import express from 'express';
import auth from '../../middleware/auth';
import { Role } from '@prisma/client';
import { CommentControllers } from './comment.controller';
import { cacheMiddleware, clearCacheAfterMutation } from '../../middleware/cache';
import { checkBanned } from '../../middleware/checkBanned';


const router = express.Router();

router.post('/', auth(Role.ADMIN, Role.SUPER_ADMIN,Role.USER), checkBanned, clearCacheAfterMutation(["cache:*/api/v1/comments*", "cache:*/api/v1/stories/*", "cache:*/api/v1/users/me*", "cache:*/api/v1/users/*", "cache:*/api/v1/points*"]), CommentControllers.createComment);
router.post('/reply', auth(Role.USER, Role.ADMIN, Role.SUPER_ADMIN), checkBanned, clearCacheAfterMutation(["cache:*/api/v1/comments*", "cache:*/api/v1/stories/*"]), CommentControllers.createReply);
router.get('/', cacheMiddleware(180), CommentControllers.getAllComments); // 3 minutes cache
router.get('/:id', cacheMiddleware(300), CommentControllers.getSingleComment); // 5 minutes cache
router.patch('/:id', auth(), clearCacheAfterMutation(["cache:*/api/v1/comments*", "cache:*/api/v1/stories/*"]), CommentControllers.updateComment);
router.delete('/:id', auth(), clearCacheAfterMutation(["cache:*/api/v1/comments*", "cache:*/api/v1/stories/*"]), CommentControllers.deleteComment);
router.delete('/reply/:id', auth(), clearCacheAfterMutation(["cache:*/api/v1/comments*", "cache:*/api/v1/stories/*"]), CommentControllers.deleteReply);

export const CommentRoutes = router;
