"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_routes_1 = require("../modules/auth/auth.routes");
const notification_routes_1 = require("../modules/notifications/notification.routes");
const upload_route_1 = require("../modules/upload/upload.route");
const user_routes_1 = require("../modules/user/user.routes");
const webhook_Routes_1 = require("../modules/webhook/webhook.Routes");
const follower_route_1 = require("../modules/follower/follower.route");
const comment_route_1 = require("../modules/Comment/comment.route");
const reaction_route_1 = require("../modules/reaction/reaction.route");
const storyReport_route_1 = require("../modules/StoryReport/storyReport.route");
const story_routes_1 = require("../modules/Story/story.routes");
const points_route_1 = require("../modules/points/points.route");
const commentReport_route_1 = require("../modules/CommentReport/commentReport.route");
const router = (0, express_1.Router)();
const routes = [
    {
        path: "/users",
        component: user_routes_1.userRoutes
    },
    {
        path: "/auth",
        component: auth_routes_1.authRoutes
    },
    {
        path: "/upload",
        component: upload_route_1.UploadRoutes
    },
    {
        path: "/notifications",
        component: notification_routes_1.NotificationsRouters
    },
    {
        path: "/webhook",
        component: webhook_Routes_1.webhookRouter
    },
    {
        path: "/followers",
        component: follower_route_1.FollowerRoutes
    },
    {
        path: "/stories",
        component: story_routes_1.StoryRoutes
    },
    {
        path: "/story-reports",
        component: storyReport_route_1.StoryReportRoutes
    },
    {
        path: "/comment-reports",
        component: commentReport_route_1.CommentReportRoutes
    },
    {
        path: "/comments",
        component: comment_route_1.CommentRoutes
    },
    {
        path: "/reactions",
        component: reaction_route_1.ReactionRoutes
    },
    {
        path: "/points",
        component: points_route_1.PointsRoutes
    },
];
routes.forEach(route => router.use(route.path, route.component));
exports.default = router;
