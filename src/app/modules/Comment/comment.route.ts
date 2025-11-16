import express from 'express';
import auth from '../../middleware/auth';
import { Role } from '@prisma/client';
import { CommentControllers } from './comment.controller';


const router = express.Router();

router.post('/', auth(Role.ADMIN, Role.SUPER_ADMIN), CommentControllers.createComment);
router.post('/reply', auth(Role.USER, Role.ADMIN, Role.SUPER_ADMIN), CommentControllers.createReply);
router.get('/', CommentControllers.getAllComments);
router.get('/:id', CommentControllers.getSingleComment);
router.patch('/:id', auth(Role.ADMIN, Role.SUPER_ADMIN), CommentControllers.updateComment);
router.delete('/:id', auth(Role.ADMIN, Role.SUPER_ADMIN), CommentControllers.deleteComment);
router.delete('/reply/:id', auth(Role.USER, Role.ADMIN, Role.SUPER_ADMIN), CommentControllers.deleteReply);

export const CommentRoutes = router;
