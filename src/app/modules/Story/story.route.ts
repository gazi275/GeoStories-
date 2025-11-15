import express from 'express';
import auth from '../../middleware/auth';
import { Role } from '@prisma/client';
import { StoryControllers } from './story.controller';

const router = express.Router();

router.post('/', auth(Role.ADMIN, Role.SUPER_ADMIN), StoryControllers.createStory);
router.get('/', StoryControllers.getAllStorys);
router.get('/:id', StoryControllers.getSingleStory);
router.patch('/:id', auth(Role.ADMIN, Role.SUPER_ADMIN), StoryControllers.updateStory);
router.delete('/:id', auth(Role.ADMIN, Role.SUPER_ADMIN), StoryControllers.deleteStory);

export const StoryRoutes = router;
