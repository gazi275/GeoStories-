import express from 'express';
import auth from '../../middleware/auth';
import { Role } from '@prisma/client';
import { CommentControllers } from './comment.controller';

const router = express.Router();

router.post('/', auth(Role.ADMIN, Role.SUPER_ADMIN), CommentControllers.createComment);
router.get('/', CommentControllers.getAllComments);
router.get('/:id', CommentControllers.getSingleComment);
router.patch('/:id', auth(Role.ADMIN, Role.SUPER_ADMIN), CommentControllers.updateComment);
router.delete('/:id', auth(Role.ADMIN, Role.SUPER_ADMIN), CommentControllers.deleteComment);

export const CommentRoutes = router;
