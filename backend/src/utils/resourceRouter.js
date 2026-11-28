const express = require('express');
const asyncHandler = require('./asyncHandler');
const { authenticate, authorize } = require('../middleware/auth');

function createResourceRouter(controller, options = {}) {
  const route = express.Router();
  route.get('/', options.publicList ? asyncHandler(controller.list) : [authenticate, asyncHandler(controller.list)]);
  route.get('/:id', options.publicGet ? asyncHandler(controller.get) : [authenticate, asyncHandler(controller.get)]);
  route.post('/', [authenticate, ...(options.createRoles ? [authorize(...options.createRoles)] : []), asyncHandler(controller.create)]);
  route.patch('/:id', [authenticate, ...(options.updateRoles ? [authorize(...options.updateRoles)] : []), asyncHandler(controller.update)]);
  route.delete('/:id', [authenticate, ...(options.deleteRoles ? [authorize(...options.deleteRoles)] : []), asyncHandler(controller.remove)]);
  return route;
}

module.exports = createResourceRouter;
