import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  let controller: HealthController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
    }).compile();

    controller = module.get<HealthController>(HealthController);
  });

  it('retourne exactement { status: "ok", ref: "mangue-42" }', () => {
    expect(controller.getHealth()).toEqual({
      status: 'ok',
      ref: 'mangue-42',
    });
  });
});
