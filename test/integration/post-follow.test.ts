import {describe, it, expect} from '#ketting-test';

import {Ketting, Resource} from 'ketting';

describe('Issuing a POST request', async () => {


  it('should have returned and created a new resource', async ({testApplicationUris}) => {

    const resource = new Ketting(testApplicationUris.createTenantUri() + '/hal1.json').go();
    const newResource = await resource.postFollow({
      data: { title: 'Posted resource' }
    }) as Resource;

    expect(newResource).to.be.an.instanceof(Resource);
    expect(newResource.uri).to.match(/\.json$/);

    const newBody = await newResource.get();
    expect(newBody.data).to.eql({title: 'Posted resource'});
  });

  it('should return the existing resource when a HTTP status 303 is received', async ({testApplicationUris}) => {
    const tenantUri = testApplicationUris.createTenantUri();
    const resource = new Ketting(tenantUri + '/hal1.json').go('see-other');

    const existingResource = await resource.postFollow({
      data: { title: 'Posted resource' }
    });

    expect(existingResource).to.be.an.instanceof(Resource);
    expect(existingResource.uri).to.equal(tenantUri + '/hal2.json');
  });

  it('should return the new resource when a redirected request receives a HTTP status 201', async ({testApplicationUris}) => {
    const tenantUri = testApplicationUris.createTenantUri();
    const resource = new Ketting(tenantUri + '/hal1.json').go('temporary-redirect');

    const newResource = await resource.postFollow({
      data: { title: 'Posted resource' }
    });

    expect(newResource.uri).to.equal(tenantUri + '/1.json');
    const newState = await newResource.get();
    expect(newState.data).to.eql({title: 'Posted resource'});
  });

  it('should throw an exception when there was a HTTP error', async ({testApplicationUris}) => {
    const ketting = new Ketting(testApplicationUris.createTenantUri() + '/hal1.json');

    const resource400 = await ketting.follow('error400');
    let exception;
    try {
      await resource400.postFollow({
        data: {foo: 'bar'}
      });
    } catch (ex: any) {
      exception = ex;
    }
    expect(exception.response.status).to.equal(400);

  });

});
