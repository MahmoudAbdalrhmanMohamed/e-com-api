import { Body, Controller, INestApplication, Post } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { registerDto } from '../modules/auth/dtos/registerDto.dto.js';
import { validationPipe } from './validation.js';

@Controller('probe')
class ProbeController {
  @Post()
  create(@Body() body: registerDto) {
    return body;
  }
}

describe('global validation pipe', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [ProbeController],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(validationPipe);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('rejects a bad email with 400 and names the field', async () => {
    const response = await request(app.getHttpServer())
      .post('/probe')
      .send({ email: 'not-an-email', password: 'Str0ng!pass1' });

    expect(response.status).toBe(400);
    expect(response.body.message.join(' ')).toContain('email');
  });

  it('rejects a body carrying an undeclared field', async () => {
    const response = await request(app.getHttpServer())
      .post('/probe')
      .send({ email: 'applicant@example.com', password: 'Str0ng!pass1', role: 'ADMIN' });

    expect(response.status).toBe(400);
    expect(response.body.message.join(' ')).toContain('role');
  });

  it('accepts a valid body and strips nothing it should keep', async () => {
    const response = await request(app.getHttpServer())
      .post('/probe')
      .send({ email: 'applicant@example.com', password: 'Str0ng!pass1' });

    expect(response.status).toBe(201);
    expect(response.body.email).toBe('applicant@example.com');
  });
});
