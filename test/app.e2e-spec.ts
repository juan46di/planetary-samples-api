import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule, ObserveInstrument } from './../src/app.module.js';

describe('Application (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    app = await NestFactory.create(AppModule, {
      instrument: ObserveInstrument,
    });
    await app.init();
  });

  it('serves the sample-management interface at /', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Content-Type', /text\/html/)
      .expect(/Muestras planetarias/);
  });

  it('serves the GraphiQL interface at /graphql', () => {
    return request(app.getHttpServer())
      .get('/graphql')
      .set('Accept', 'text/html')
      .expect(200)
      .expect('Content-Type', /text\/html/)
      .expect(/GraphiQL/);
  });

  it('supports REST sample CRUD', async () => {
    const created = await request(app.getHttpServer())
      .post('/samples')
      .send({
        title: 'Muestra REST',
        description: 'Registro e2e para verificar REST.',
        properties: ['Crystalline'],
        sector: 'Cráter Norte',
      })
      .expect(201);
    const id = created.body.id as string;

    await request(app.getHttpServer())
      .get(`/samples/${id}`)
      .expect(200)
      .expect(({ body }) => expect(body.title).toBe('Muestra REST'));

    await request(app.getHttpServer())
      .patch(`/samples/${id}`)
      .send({ title: 'Muestra REST actualizada' })
      .expect(200)
      .expect(({ body }) =>
        expect(body.title).toBe('Muestra REST actualizada'),
      );

    await request(app.getHttpServer()).delete(`/samples/${id}`).expect(200);
    await request(app.getHttpServer()).get(`/samples/${id}`).expect(404);
  });

  it('serves the GraphQL sample query and CRUD mutations', async () => {
    const created = await request(app.getHttpServer())
      .post('/graphql')
      .send({
        query: `mutation {
          createSample(input: {
            title: "Muestra de prueba"
            description: "Registro e2e para verificar GraphQL."
            properties: [CRYSTALLINE]
            sector: CRATER_NORTE
          }) {
            id title status properties sector
          }
        }`,
      })
      .expect(200);

    const id = created.body.data.createSample.id as string;
    expect(created.body.data.createSample.title).toBe('Muestra de prueba');

    const queried = await request(app.getHttpServer())
      .post('/graphql')
      .send({
        query: `query ($id: ID!) { sample(id: $id) { id title } }`,
        variables: { id },
      })
      .expect(200);
    expect(queried.body.data.sample.id).toBe(id);

    const updated = await request(app.getHttpServer())
      .post('/graphql')
      .send({
        query: `mutation ($id: ID!) {
          updateSample(id: $id, input: { title: "Muestra actualizada" }) {
            id title
          }
        }`,
        variables: { id },
      })
      .expect(200);
    expect(updated.body.data.updateSample.title).toBe('Muestra actualizada');

    const removed = await request(app.getHttpServer())
      .post('/graphql')
      .send({
        query: `mutation ($id: ID!) {
          removeSample(id: $id) { id title }
        }`,
        variables: { id },
      })
      .expect(200);
    expect(removed.body.data.removeSample.id).toBe(id);
  });

  afterEach(async () => {
    await app.close();
  });
});
