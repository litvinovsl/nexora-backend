import { AppModule } from './app.module';

const listenMock = jest.fn();
const useGlobalPipesMock = jest.fn();
const createMock = jest.fn().mockResolvedValue({
  useGlobalPipes: useGlobalPipesMock,
  listen: listenMock,
});

jest.mock('@nestjs/core', () => ({
  NestFactory: {
    create: (...args: unknown[]) => createMock(...args),
  },
}));

describe('bootstrap (main.ts)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    delete process.env.PORT;
  });

  it('создает app, подключает ValidationPipe и слушает порт по умолчанию', async () => {
    const logSpy = jest.spyOn(console, 'log').mockImplementation();
    const { bootstrap } = await import('./main');

    await bootstrap();

    expect(createMock).toHaveBeenCalledWith(AppModule);
    expect(useGlobalPipesMock).toHaveBeenCalledTimes(1);
    expect(listenMock).toHaveBeenCalledWith(3000);
    expect(logSpy).toHaveBeenCalledWith('API: http://localhost:3000');

    logSpy.mockRestore();
  });

  it('использует PORT из env', async () => {
    process.env.PORT = '4300';
    const logSpy = jest.spyOn(console, 'log').mockImplementation();
    const { bootstrap } = await import('./main');

    await bootstrap();

    expect(listenMock).toHaveBeenCalledWith('4300');
    expect(logSpy).toHaveBeenCalledWith('API: http://localhost:4300');

    logSpy.mockRestore();
  });
});
