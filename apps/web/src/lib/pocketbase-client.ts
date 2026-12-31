import PocketBase, { type SendOptions } from 'pocketbase';

// The SDK supplies browser auth storage only; these endpoints run in our Worker.
const POCKETBASE_API_URL = '/api/identity';

const pocketbaseClient = new PocketBase(POCKETBASE_API_URL);
export let authReady: Promise<void> = Promise.resolve();

// PocketBase 0.42+ answers 401 to any request carrying an expired or unknown
// token, public reads included.
if (typeof window !== 'undefined') {
	const { authStore } = pocketbaseClient;

	pocketbaseClient.afterSend = (response: Response, data: unknown, options?: SendOptions) => {
		if (response.status === 401 && authStore.token && options?.headers?.Authorization === authStore.token) {
			authStore.clear();
		}

		return data;
	};

	if (authStore.token && !authStore.isValid) {
		authStore.clear();
	} else if (authStore.isValid && authStore.record?.collectionName) {
		const initialToken = authStore.token;
		authReady = pocketbaseClient
			.collection(authStore.record.collectionName)
			.authRefresh({ requestKey: null })
			.then(() => {})
			.catch(error => {
				if (error.status === 401 && authStore.token === initialToken) authStore.clear();
			});
	}
}

export default pocketbaseClient;

export { pocketbaseClient, POCKETBASE_API_URL };
