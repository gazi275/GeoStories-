# Flutter Integration Guide - Stripe Subscription

## 🎯 Overview

This guide shows how to integrate Stripe subscriptions in your Flutter app with **minimal configuration**. The backend automatically handles success/cancel URLs using deep links.

---

## ✅ **What Changed (Backend)**

### Default URLs Configuration

The backend now uses **default deep link URLs** if you don't provide them:

```
Default Success URL: myapp://subscription/success?session_id={CHECKOUT_SESSION_ID}
Default Cancel URL:  myapp://subscription/cancel
```

### API Request (Simplified)

**Before (Required 3 fields):**
```json
{
  "subscriptionPlanId": "plan_123",
  "successUrl": "myapp://subscription/success?session_id={CHECKOUT_SESSION_ID}",
  "cancelUrl": "myapp://subscription/cancel"
}
```

**After (Only 1 field required):**
```json
{
  "subscriptionPlanId": "plan_123"
}
```

---

## 🔧 **Backend Configuration**

### Option 1: Use Default URLs (Recommended for Flutter)

Just use the API without providing URLs. Backend uses default deep links.

### Option 2: Custom URLs via Environment Variables

Add to your `.env` file:

```env
# Custom deep link URLs for your Flutter app
STRIPE_SUCCESS_URL=yourapp://subscription/success?session_id={CHECKOUT_SESSION_ID}
STRIPE_CANCEL_URL=yourapp://subscription/cancel
```

Replace `myapp` or `yourapp` with your actual app scheme name.

### Option 3: Override URLs Per Request

You can still provide custom URLs in the request body if needed:

```json
{
  "subscriptionPlanId": "plan_123",
  "successUrl": "https://yourwebsite.com/success",
  "cancelUrl": "https://yourwebsite.com/cancel"
}
```

---

## 📱 **Flutter Implementation**

### 1. Add Dependencies

```yaml
# pubspec.yaml
dependencies:
  http: ^1.1.0
  url_launcher: ^6.2.0
  uni_links: ^0.5.1  # For deep link handling
  flutter_secure_storage: ^9.0.0  # For token storage
```

### 2. Configure Deep Links

#### Android Configuration

```xml
<!-- android/app/src/main/AndroidManifest.xml -->
<manifest>
    <application>
        <activity android:name=".MainActivity">
            <!-- Existing config... -->
            
            <!-- Add this intent filter -->
            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                
                <!-- Replace 'myapp' with your app scheme -->
                <data
                    android:scheme="myapp"
                    android:host="subscription" />
            </intent-filter>
        </activity>
    </application>
</manifest>
```

#### iOS Configuration

```xml
<!-- ios/Runner/Info.plist -->
<dict>
    <!-- Existing keys... -->
    
    <!-- Add this -->
    <key>CFBundleURLTypes</key>
    <array>
        <dict>
            <key>CFBundleURLSchemes</key>
            <array>
                <string>myapp</string> <!-- Replace with your app scheme -->
            </array>
        </dict>
    </array>
</dict>
```

### 3. Create Subscription Service

```dart
// lib/services/subscription_service.dart
import 'package:http/http.dart' as http;
import 'package:url_launcher/url_launcher.dart';
import 'dart:convert';
import 'dart:async';

class SubscriptionService {
  final String baseUrl = 'https://your-api.com/api/v1';
  
  // Get auth token from secure storage
  Future<String?> _getToken() async {
    // Implement your token retrieval logic
    // Example: await storage.read(key: 'auth_token');
    return 'YOUR_AUTH_TOKEN';
  }
  
  /// Get all available subscription plans
  Future<List<dynamic>> getPlans() async {
    try {
      final response = await http.get(
        Uri.parse('$baseUrl/subscriptions'),
      );
      
      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        return data['data']['subscriptions'] ?? [];
      }
      
      return [];
    } catch (e) {
      print('Error fetching plans: $e');
      return [];
    }
  }
  
  /// Create checkout session (SIMPLIFIED - no URLs needed!)
  Future<String?> createCheckoutSession(String planId) async {
    try {
      final token = await _getToken();
      
      final response = await http.post(
        Uri.parse('$baseUrl/subscriptions/checkout-session'),
        headers: {
          'Authorization': 'Bearer $token',
          'Content-Type': 'application/json',
        },
        body: jsonEncode({
          'subscriptionPlanId': planId,
          // No need to provide URLs! Backend uses defaults
        }),
      );
      
      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        return data['data']['url']; // Stripe Checkout URL
      }
      
      print('Error: ${response.body}');
      return null;
    } catch (e) {
      print('Error creating checkout session: $e');
      return null;
    }
  }
  
  /// Open Stripe Checkout in browser
  Future<void> openCheckout(String checkoutUrl) async {
    final uri = Uri.parse(checkoutUrl);
    
    if (await canLaunchUrl(uri)) {
      await launchUrl(
        uri,
        mode: LaunchMode.externalApplication, // Opens in browser
      );
    } else {
      throw 'Could not launch $checkoutUrl';
    }
  }
  
  /// Check if user has active subscription
  Future<Map<String, dynamic>?> getMySubscription() async {
    try {
      final token = await _getToken();
      
      final response = await http.get(
        Uri.parse('$baseUrl/subscriptions/my-subscription'),
        headers: {
          'Authorization': 'Bearer $token',
        },
      );
      
      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        return data['data'];
      }
      
      return null;
    } catch (e) {
      print('Error checking subscription: $e');
      return null;
    }
  }
  
  /// Cancel subscription
  Future<bool> cancelSubscription({bool cancelAtPeriodEnd = true}) async {
    try {
      final token = await _getToken();
      
      final response = await http.post(
        Uri.parse('$baseUrl/subscriptions/cancel'),
        headers: {
          'Authorization': 'Bearer $token',
          'Content-Type': 'application/json',
        },
        body: jsonEncode({
          'cancelAtPeriodEnd': cancelAtPeriodEnd,
        }),
      );
      
      return response.statusCode == 200;
    } catch (e) {
      print('Error cancelling subscription: $e');
      return false;
    }
  }
}
```

### 4. Create Subscription Screen

```dart
// lib/screens/subscription_screen.dart
import 'package:flutter/material.dart';
import 'package:uni_links/uni_links.dart';
import '../services/subscription_service.dart';
import 'dart:async';

class SubscriptionScreen extends StatefulWidget {
  @override
  _SubscriptionScreenState createState() => _SubscriptionScreenState();
}

class _SubscriptionScreenState extends State<SubscriptionScreen> {
  final SubscriptionService _service = SubscriptionService();
  
  List<dynamic> plans = [];
  bool isLoading = true;
  Timer? _pollingTimer;
  StreamSubscription? _deepLinkSubscription;
  
  @override
  void initState() {
    super.initState();
    _loadPlans();
    _initDeepLinks();
  }
  
  /// Load available plans
  Future<void> _loadPlans() async {
    setState(() => isLoading = true);
    
    final fetchedPlans = await _service.getPlans();
    
    setState(() {
      plans = fetchedPlans;
      isLoading = false;
    });
  }
  
  /// Initialize deep link listener
  void _initDeepLinks() {
    // Listen for deep links while app is running
    _deepLinkSubscription = linkStream.listen((String? link) {
      if (link != null) {
        _handleDeepLink(link);
      }
    });
    
    // Check if app was opened with a deep link
    getInitialLink().then((String? link) {
      if (link != null) {
        _handleDeepLink(link);
      }
    });
  }
  
  /// Handle deep link from Stripe redirect
  void _handleDeepLink(String link) {
    final uri = Uri.parse(link);
    
    if (uri.path.contains('success')) {
      // Payment successful!
      _pollingTimer?.cancel();
      
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('✅ Subscription activated!'),
          backgroundColor: Colors.green,
        ),
      );
      
      // Navigate to premium features
      Navigator.pushReplacementNamed(context, '/home');
      
    } else if (uri.path.contains('cancel')) {
      // Payment cancelled
      _pollingTimer?.cancel();
      
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Payment cancelled'),
          backgroundColor: Colors.orange,
        ),
      );
    }
  }
  
  /// Start subscription flow
  Future<void> _subscribe(String planId, String planName) async {
    // Show loading
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (context) => Center(child: CircularProgressIndicator()),
    );
    
    // Create checkout session
    final checkoutUrl = await _service.createCheckoutSession(planId);
    
    Navigator.pop(context); // Close loading
    
    if (checkoutUrl != null) {
      // Open Stripe Checkout
      await _service.openCheckout(checkoutUrl);
      
      // Start polling to check subscription status
      _startPolling();
      
      // Show info message
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Complete payment in browser to activate subscription'),
          duration: Duration(seconds: 5),
        ),
      );
    } else {
      // Error
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Failed to create checkout session')),
      );
    }
  }
  
  /// Poll subscription status every 3 seconds
  void _startPolling() {
    _pollingTimer?.cancel();
    
    _pollingTimer = Timer.periodic(Duration(seconds: 3), (timer) async {
      final subscription = await _service.getMySubscription();
      
      if (subscription != null && 
          subscription['subscriptionStatus'] == 'ACTIVE') {
        timer.cancel();
        
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('🎉 Subscription activated!'),
            backgroundColor: Colors.green,
          ),
        );
        
        Navigator.pushReplacementNamed(context, '/home');
      }
    });
    
    // Auto-stop polling after 5 minutes
    Future.delayed(Duration(minutes: 5), () {
      _pollingTimer?.cancel();
    });
  }
  
  @override
  Widget build(BuildContext context) {
    if (isLoading) {
      return Scaffold(
        body: Center(child: CircularProgressIndicator()),
      );
    }
    
    return Scaffold(
      appBar: AppBar(
        title: Text('Choose a Plan'),
        backgroundColor: Colors.blue,
      ),
      body: plans.isEmpty
          ? Center(child: Text('No plans available'))
          : ListView.builder(
              padding: EdgeInsets.all(16),
              itemCount: plans.length,
              itemBuilder: (context, index) {
                final plan = plans[index];
                final price = plan['actualPrice'] ?? plan['price'];
                
                return Card(
                  elevation: 4,
                  margin: EdgeInsets.only(bottom: 16),
                  child: Padding(
                    padding: EdgeInsets.all(20),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          plan['name'],
                          style: TextStyle(
                            fontSize: 24,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        SizedBox(height: 8),
                        Text(
                          '\$${price} / ${plan['interval']}',
                          style: TextStyle(
                            fontSize: 20,
                            color: Colors.green,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                        SizedBox(height: 12),
                        Text(
                          plan['description'] ?? '',
                          style: TextStyle(
                            fontSize: 14,
                            color: Colors.grey[700],
                          ),
                        ),
                        SizedBox(height: 20),
                        SizedBox(
                          width: double.infinity,
                          height: 50,
                          child: ElevatedButton(
                            onPressed: () => _subscribe(
                              plan['id'],
                              plan['name'],
                            ),
                            style: ElevatedButton.styleFrom(
                              backgroundColor: Colors.blue,
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(8),
                              ),
                            ),
                            child: Text(
                              'Subscribe Now',
                              style: TextStyle(
                                fontSize: 16,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
    );
  }
  
  @override
  void dispose() {
    _pollingTimer?.cancel();
    _deepLinkSubscription?.cancel();
    super.dispose();
  }
}
```

### 5. Check Subscription Status (Optional)

```dart
// lib/widgets/subscription_status_widget.dart
import 'package:flutter/material.dart';
import '../services/subscription_service.dart';

class SubscriptionStatusWidget extends StatefulWidget {
  @override
  _SubscriptionStatusWidgetState createState() => _SubscriptionStatusWidgetState();
}

class _SubscriptionStatusWidgetState extends State<SubscriptionStatusWidget> {
  final SubscriptionService _service = SubscriptionService();
  Map<String, dynamic>? subscription;
  bool isLoading = true;
  
  @override
  void initState() {
    super.initState();
    _checkStatus();
  }
  
  Future<void> _checkStatus() async {
    final sub = await _service.getMySubscription();
    setState(() {
      subscription = sub;
      isLoading = false;
    });
  }
  
  Future<void> _cancelSubscription() async {
    final confirm = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: Text('Cancel Subscription?'),
        content: Text('Your subscription will remain active until the end of the billing period.'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: Text('Keep Subscription'),
          ),
          TextButton(
            onPressed: () => Navigator.pop(context, true),
            child: Text('Cancel', style: TextStyle(color: Colors.red)),
          ),
        ],
      ),
    );
    
    if (confirm == true) {
      final success = await _service.cancelSubscription();
      
      if (success) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Subscription will be cancelled at period end')),
        );
        _checkStatus();
      }
    }
  }
  
  @override
  Widget build(BuildContext context) {
    if (isLoading) {
      return Center(child: CircularProgressIndicator());
    }
    
    if (subscription == null) {
      return Card(
        child: Padding(
          padding: EdgeInsets.all(16),
          child: Column(
            children: [
              Icon(Icons.info_outline, size: 48, color: Colors.grey),
              SizedBox(height: 8),
              Text('No active subscription'),
              SizedBox(height: 16),
              ElevatedButton(
                onPressed: () {
                  Navigator.pushNamed(context, '/subscription');
                },
                child: Text('Subscribe Now'),
              ),
            ],
          ),
        ),
      );
    }
    
    final status = subscription!['subscriptionStatus'];
    final endDate = DateTime.parse(subscription!['subscriptionEnd']);
    final plan = subscription!['subscriptionPlan'];
    
    return Card(
      child: Padding(
        padding: EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(
                  status == 'ACTIVE' ? Icons.check_circle : Icons.cancel,
                  color: status == 'ACTIVE' ? Colors.green : Colors.red,
                ),
                SizedBox(width: 8),
                Text(
                  status == 'ACTIVE' ? 'Active Subscription' : 'Inactive',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ],
            ),
            SizedBox(height: 16),
            Text('Plan: ${plan['name']}'),
            Text('Price: \$${plan['price']} / ${plan['interval']}'),
            Text('Renews: ${endDate.toString().split(' ')[0]}'),
            SizedBox(height: 16),
            if (status == 'ACTIVE')
              OutlinedButton(
                onPressed: _cancelSubscription,
                style: OutlinedButton.styleFrom(
                  foregroundColor: Colors.red,
                ),
                child: Text('Cancel Subscription'),
              ),
          ],
        ),
      ),
    );
  }
}
```

---

## 🎯 **Usage Example (Minimal)**

```dart
// Simple usage in your Flutter app
import 'package:flutter/material.dart';
import 'services/subscription_service.dart';
import 'package:url_launcher/url_launcher.dart';

class SimpleSubscribeButton extends StatelessWidget {
  final String planId;
  
  const SimpleSubscribeButton({required this.planId});
  
  @override
  Widget build(BuildContext context) {
    return ElevatedButton(
      onPressed: () async {
        final service = SubscriptionService();
        
        // Create checkout session (no URLs needed!)
        final url = await service.createCheckoutSession(planId);
        
        if (url != null) {
          // Open Stripe checkout
          await launchUrl(Uri.parse(url));
        }
      },
      child: Text('Subscribe'),
    );
  }
}
```

---

## ✅ **Summary**

### What You Need to Do (Flutter):

1. **Add dependencies** (http, url_launcher, uni_links)
2. **Configure deep links** (Android + iOS)
3. **Call API with just planId**
4. **Open returned URL** in browser
5. **Listen for deep link** or poll subscription status

### What Backend Does Automatically:

✅ Uses default deep link URLs  
✅ Creates Stripe Checkout Session  
✅ Handles webhook events  
✅ Updates database  
✅ Sends notifications  

### API Call (Minimal):

```dart
POST /api/v1/subscriptions/checkout-session
{
  "subscriptionPlanId": "plan_123"
}
```

That's it! No need to provide URLs in every request. 🎉

---

## 🔧 **Customization**

### Change Default Deep Link Scheme

Update `.env` file:

```env
STRIPE_SUCCESS_URL=yourapp://subscription/success?session_id={CHECKOUT_SESSION_ID}
STRIPE_CANCEL_URL=yourapp://subscription/cancel
```

Replace `yourapp` with your actual app scheme name and update Flutter deep link configuration accordingly.

---

## 🧪 **Testing**

Use Stripe test cards:

| Card Number | Result |
|------------|--------|
| 4242 4242 4242 4242 | Success |
| 4000 0000 0000 0002 | Declined |

---

## 📚 **Additional Resources**

- [Stripe Checkout Documentation](https://stripe.com/docs/payments/checkout)
- [Flutter Deep Links](https://docs.flutter.dev/development/ui/navigation/deep-linking)
- [Complete API Documentation](STRIPE_SUBSCRIPTION_FLOW.md)

---

**🎉 Your Flutter integration is now simplified and production-ready!**
