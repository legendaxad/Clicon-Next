import { useMemo } from 'react';
import { ApolloClient, ApolloLink, InMemoryCache, from, split, NormalizedCacheObject } from '@apollo/client';
import { GraphQLWsLink } from '@apollo/client/link/subscriptions';
import { getMainDefinition } from '@apollo/client/utilities';
import { Client, createClient } from 'graphql-ws';
import createUploadLink from 'apollo-upload-client/public/createUploadLink.js';
import { onError } from '@apollo/client/link/error';
import { getJwtToken } from '../libs/auth';
let apolloClient: ApolloClient<NormalizedCacheObject>;
let wsClient: Client | null = null;

function getHeaders() {
	const headers = {} as HeadersInit;
	const token = getJwtToken();
	// @ts-ignore
	if (token) headers['Authorization'] = `Bearer ${token}`;
	return headers;
}

function createIsomorphicLink() {
	// @ts-ignore
	const uploadLink = new createUploadLink({
		uri: process.env.REACT_APP_API_GRAPHQL_URL,
		headers: { 'apollo-require-preflight': 'true' },
	});

	/** server side: no token, plain upload link (nestar returned undefined here, so SSR queries failed) **/
	if (typeof window === 'undefined') return uploadLink;

	const authLink = new ApolloLink((operation, forward) => {
		operation.setContext(({ headers = {} }) => ({
			headers: {
				...headers,
				...getHeaders(),
			},
		}));
		return forward(operation);
	});

	const errorLink = onError(({ graphQLErrors, networkError }) => {
		if (graphQLErrors) {
			graphQLErrors.map(({ message, locations, path }) =>
				console.log(`[GraphQL error]: Message: ${message}, Location: ${locations}, Path: ${path}`),
			);
		}
		if (networkError) console.log(`[Network error]: ${networkError}`);
	});

	/* WEBSOCKET SUBSCRIPTION LINK (graphql-ws): live stock, order status and store activity */
	wsClient = createClient({
		url: `${process.env.REACT_APP_API_WS ?? 'ws://127.0.0.1:3007'}/graphql`,
		lazy: true,
		retryAttempts: 10,
		connectionParams: () => {
			return { headers: getHeaders() };
		},
	});
	const wsLink = new GraphQLWsLink(wsClient);

	const splitLink = split(
		({ query }) => {
			const definition = getMainDefinition(query);
			return definition.kind === 'OperationDefinition' && definition.operation === 'subscription';
		},
		wsLink,
		from([authLink, uploadLink]),
	);

	return from([errorLink, splitLink]);
}

/** after login or logout the socket reconnects, so subscriptions use the new token **/
export function restartWsClient() {
	wsClient?.terminate();
}

function createApolloClient() {
	return new ApolloClient({
		ssrMode: typeof window === 'undefined',
		link: createIsomorphicLink(),
		cache: new InMemoryCache(),
		resolvers: {},
	});
}

export function initializeApollo(initialState = null) {
	const _apolloClient = apolloClient ?? createApolloClient();
	if (initialState) _apolloClient.cache.restore(initialState);
	if (typeof window === 'undefined') return _apolloClient;
	if (!apolloClient) apolloClient = _apolloClient;

	return _apolloClient;
}

export function useApollo(initialState: any) {
	return useMemo(() => initializeApollo(initialState), [initialState]);
}
