import express from 'express';
import auth from '../../middleware/auth';
import { Role } from '@prisma/client';
import { StoryReportControllers } from './storyReport.controller';
import { clearCacheAfterMutation } from '../../middleware/cache';

const router = express.Router();

router.post('/', auth(), clearCacheAfterMutation(["cache:*/api/v1/stories/*", "cache:*/api/v1/story-reports*"]), StoryReportControllers.createStoryReport);
router.get('/', StoryReportControllers.getAllStoryReports);
router.get('/:id', StoryReportControllers.getSingleStoryReport);
router.patch('/:id', auth(), clearCacheAfterMutation(["cache:*/api/v1/stories/*", "cache:*/api/v1/story-reports*"]), StoryReportControllers.updateStoryReport);
router.delete('/:id', auth(Role.ADMIN, Role.SUPER_ADMIN), clearCacheAfterMutation(["cache:*/api/v1/stories/*", "cache:*/api/v1/story-reports*"]), StoryReportControllers.deleteStoryReport);

export const StoryReportRoutes = router;
