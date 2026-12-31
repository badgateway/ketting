import {expect, describe, it} from '#ketting-test';

import {Ketting, Resource} from 'ketting';

describe('Invoking submitFollow on an action', async () => {

  it('should return the new resource when a header Local with HTTP status 201 is received', async ({testApplicationUris}) => {

    const serverUri = testApplicationUris.createTenantUri();
    const ketting = new Ketting(serverUri + '/hal-forms.json');

    const state = await ketting.go().get();
    const newResource = await state.action('create').submitFollow({title: 'Posted resource'});

    expect(newResource).to.be.an.instanceof(Resource);

    const newState = await newResource.get();
    expect(newState.uri).to.not.eq(state.uri);
    expect(newState.uri).to.match(/\.json$/);

    expect(newState.data).to.eql({title: 'Posted resource'});
  });

  it('should return the same resource when an HTTP status 204 is received', async ({testApplicationUris}) => {
    const serverUri = testApplicationUris.createTenantUri();
    const ketting = new Ketting(serverUri + '/hal-forms.json');

    const state = await ketting.go().get();
    const updatedResource = await state.action('update').submitFollow({foo: 'baz'});

    expect(updatedResource).to.be.an.instanceof(Resource);

    const updatedState = await updatedResource.get();
    expect(updatedState.uri).to.eq(state.uri);

    expect(updatedState.data).to.eql({foo: 'baz'});
  });

  it('should return the existing resource when an HTTP status 303 is received', async ({testApplicationUris}) => {
    const serverUri = testApplicationUris.createTenantUri();
    const ketting = new Ketting(serverUri + '/hal-forms.json');

    const state = await ketting.go().get();
    const existingResource = await state.action('createExisting').submitFollow({title: 'Posted resource'});

    expect(existingResource).to.be.an.instanceof(Resource);
    expect(existingResource.uri).to.eq(serverUri + '/hal2.json');
  });

  it('should return the new resource when a redirected request receives an HTTP status 201', async ({testApplicationUris}) => {
    const serverUri = testApplicationUris.createTenantUri();
    const ketting = new Ketting(serverUri + '/hal-forms.json');

    const state = await ketting.go().get();
    const newResource = await state.action('createWithTemporaryRedirect').submitFollow({title: 'Posted resource'});

    expect(newResource.uri).to.eq(serverUri + '/1.json');
    const newState = await newResource.get();
    expect(newState.data).to.eql({title: 'Posted resource'});
  });

  it('should throw an exception when there was an HTTP error', async ({testApplicationUris}) => {
    const serverUri = testApplicationUris.createTenantUri();
    const ketting = new Ketting(serverUri + '/hal-forms.json');

    const state = await ketting.go().get();
    const action = state.action('createFailingWithStatus400');
    let exception;
    try {
      await action.submitFollow({
        data: {foo: 'bar'}
      });
    } catch (ex: any) {
      exception = ex;
    }
    expect(exception.response.status).to.equal(400);
  });

});
