import { Router } from "express"
import { authRoutes } from "../modules/auth/auth.routes"
import { NotificationsRouters } from "../modules/notifications/notification.routes"


import { UploadRoutes } from "../modules/upload/upload.route"
import { userRoutes } from "../modules/user/user.routes"
// ⚠️ Webhook route is registered directly in app.ts (BEFORE express.json middleware)
// import { webhookRouter } from "../modules/webhook/webhook.Routes"
import { FollowerRoutes } from "../modules/follower/follower.route"
import { CommentRoutes } from "../modules/Comment/comment.route"
import { ReactionRoutes } from "../modules/reaction/reaction.route"
import { StoryReportRoutes } from "../modules/StoryReport/storyReport.route"
import { StoryRoutes } from "../modules/Story/story.routes"
import { PointsRoutes } from "../modules/points/points.route"
import { CommentReportRoutes } from "../modules/CommentReport/commentReport.route"
import { AnalyticsRoutes } from "../modules/analytics/analytics.routes"
import { SubscriptionRoutes } from "../modules/subscription/subscription.routes"
import { TagRoutes } from "../modules/tags/tags.routes"


const router = Router()
const routes = [
    {
        path: "/users",
        component: userRoutes
    },
    {
        path: "/auth",
        component: authRoutes
    },
    {
        path: "/upload",
        component: UploadRoutes
    },
    {
        path: "/notifications",
        component: NotificationsRouters
    },

    // ⚠️ Webhook route removed - registered in app.ts for raw body access
    // {
    //     path: "/webhook",
    //     component: webhookRouter
    // },
    {
        path: "/followers",
        component: FollowerRoutes
    },
    {
        path: "/stories",
        component: StoryRoutes
    },
    {
        path: "/story-reports",
        component: StoryReportRoutes
    },
    {
        path: "/comment-reports",
        component: CommentReportRoutes
    },
    {
        path: "/comments",
        component: CommentRoutes
    },
    {
        path: "/reactions",
        component: ReactionRoutes
    },
    {
        path: "/points",
        component: PointsRoutes
    },
    {
        path: "/analytics",
        component: AnalyticsRoutes
    },
    {
        path: "/subscriptions",
        component: SubscriptionRoutes
    },
    {
        path: "/tags",
        component: TagRoutes
    },
]

routes.forEach(route => router.use(route.path, route.component))
export default router