import express from 'express';
import auth from '../../middleware/auth';
import { Role } from '@prisma/client';
import { CommentControllers } from './comment.controller';
import { cacheMiddleware, clearCacheAfterMutation } from '../../middleware/cache';
import { checkBanned } from '../../middleware/checkBanned';


const router = express.Router();

router.post('/', auth(Role.ADMIN, Role.SUPER_ADMIN,Role.USER), checkBanned, clearCacheAfterMutation(["cache:*/api/v1/comments*"]), CommentControllers.createComment);
router.post('/reply', auth(Role.USER, Role.ADMIN, Role.SUPER_ADMIN), checkBanned, clearCacheAfterMutation(["cache:*/api/v1/comments*"]), CommentControllers.createReply);
router.get('/', cacheMiddleware(180), CommentControllers.getAllComments); // 3 minutes cache
router.get('/:id', cacheMiddleware(300), CommentControllers.getSingleComment); // 5 minutes cache
router.patch('/:id', auth(Role.ADMIN, Role.SUPER_ADMIN), clearCacheAfterMutation(["cache:*/api/v1/comments*"]), CommentControllers.updateComment);
router.delete('/:id', auth(Role.ADMIN, Role.SUPER_ADMIN), clearCacheAfterMutation(["cache:*/api/v1/comments*"]), CommentControllers.deleteComment);
router.delete('/reply/:id', auth(Role.USER, Role.ADMIN, Role.SUPER_ADMIN), clearCacheAfterMutation(["cache:*/api/v1/comments*"]), CommentControllers.deleteReply);

export const CommentRoutes = router;
