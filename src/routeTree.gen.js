/* eslint-disable */
// @ts-nocheck
// noinspection JSUnusedGlobalSymbols

import { Route as rootRouteImport } from './routes/__root';
import { Route as IndexRouteImport } from './routes/index';
import { Route as DesignRouteImport } from './routes/design';
import { Route as OurStoryRouteImport } from './routes/our-story';
import { Route as ReadyDressesRouteImport } from './routes/ready-dresses';

const IndexRoute = IndexRouteImport.update({
    id: '/',
    path: '/',
    getParentRoute: () => rootRouteImport,
});

const DesignRoute = DesignRouteImport.update({
    id: '/design',
    path: '/design',
    getParentRoute: () => rootRouteImport,
});

const OurStoryRoute = OurStoryRouteImport.update({
    id: '/our-story',
    path: '/our-story',
    getParentRoute: () => rootRouteImport,
});

const ReadyDressesRoute = ReadyDressesRouteImport.update({
    id: '/ready-dresses',
    path: '/ready-dresses',
    getParentRoute: () => rootRouteImport,
});

const rootRouteChildren = {
    IndexRoute: IndexRoute,
    DesignRoute: DesignRoute,
    OurStoryRoute: OurStoryRoute,
    ReadyDressesRoute: ReadyDressesRoute,
};

export const routeTree = rootRouteImport
    ._addFileChildren(rootRouteChildren)
    ._addFileTypes();