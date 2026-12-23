import { ValidationPipe } from '@nestjs/common';

// `whitelist` drops anything the DTO does not declare, and `forbidNonWhitelisted`
// turns that drop into a 400 instead of silently ignoring it. This API is ours end
// to end, so an unknown field is a client bug worth surfacing rather than swallowing.
export const validationPipe = new ValidationPipe({
  whitelist: true,
  forbidNonWhitelisted: true,
  transform: true,
});
