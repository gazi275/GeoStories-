import express from 'express';
import auth from '../../middleware/auth';
import { Role } from '@prisma/client';
import { CommentReportControllers } from './commentReport.controller';
import validateRequest from '../../middleware/validateRequest';
import { CommentReportValidations } from './commentReport.validation';
import { clearCacheAfterMutation } from '../../middleware/cache';

const router = express.Router();

// User can report a comment
router.post(
  '/',
  auth(),
  validateRequest(CommentReportValidations.createCommentReportSchema),
  clearCacheAfterMutation(["cache:*/api/v1/comment-reports*"]),
  CommentReportControllers.createCommentReport
);

// Admin can get all reported comments
router.get(
  '/',
  auth(Role.ADMIN, Role.SUPER_ADMIN),
  CommentReportControllers.getAllCommentReports
);

// Admin can get a single comment report
router.get(
  '/:id',
  auth(Role.ADMIN, Role.SUPER_ADMIN),
  CommentReportControllers.getSingleCommentReport
);

// Admin can delete a comment report (without deleting the comment)
router.delete(
  '/report/:id',
  auth(Role.ADMIN, Role.SUPER_ADMIN),
  clearCacheAfterMutation(["cache:*/api/v1/comment-reports*", "cache:*/api/v1/comments*"]),
  CommentReportControllers.deleteCommentReport
);

// Admin can delete the reported comment itself
router.delete(
  '/comment/:commentId',
  auth(Role.ADMIN, Role.SUPER_ADMIN),
  clearCacheAfterMutation(["cache:*/api/v1/comment-reports*", "cache:*/api/v1/comments*", "cache:*/api/v1/stories*"]),
  CommentReportControllers.deleteReportedComment
);

export const CommentReportRoutes = router;
