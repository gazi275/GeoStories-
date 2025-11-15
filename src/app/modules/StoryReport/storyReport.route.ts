import express from 'express';
import auth from '../../middleware/auth';
import { Role } from '@prisma/client';
import { StoryReportControllers } from './storyReport.controller';

const router = express.Router();

router.post('/', auth(Role.ADMIN, Role.SUPER_ADMIN), StoryReportControllers.createStoryReport);
router.get('/', StoryReportControllers.getAllStoryReports);
router.get('/:id', StoryReportControllers.getSingleStoryReport);
router.patch('/:id', auth(Role.ADMIN, Role.SUPER_ADMIN), StoryReportControllers.updateStoryReport);
router.delete('/:id', auth(Role.ADMIN, Role.SUPER_ADMIN), StoryReportControllers.deleteStoryReport);

export const StoryReportRoutes = router;
