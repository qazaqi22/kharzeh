/* eslint-disable */
// @ts-nocheck
// noinspection JSUnusedGlobalSymbols

import { Route as rootRouteImport } from './routes/__root';
import { Route as IndexRouteImport } from './routes/index';
import { Route as DesignRouteImport } from './routes/design';
import { Route as ReadyDressesRouteImport } from './routes/ready-dresses';

import { Route as LoginRouteImport } from './routes/login';
const LoginRoute = LoginRouteImport.update({id:'/login',path:'/login',getParentRoute:()=>rootRouteImport});
import { Route as AccountRouteImport } from './routes/account';
const AccountRoute = AccountRouteImport.update({id:'/account',path:'/account',getParentRoute:()=>rootRouteImport});
import { Route as CartRouteImport } from './routes/cart';
const CartRoute = CartRouteImport.update({id:'/cart',path:'/cart',getParentRoute:()=>rootRouteImport});
import { Route as AdminRouteImport } from './routes/admin';
const AdminRoute = AdminRouteImport.update({id:'/admin',path:'/admin',getParentRoute:()=>rootRouteImport});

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


const ReadyDressesRoute = ReadyDressesRouteImport.update({
    id: '/ready-dresses',
    path: '/ready-dresses',
    getParentRoute: () => rootRouteImport,
});

import { Route as DressIdRouteImport } from './routes/dress.$id';
const DressIdRoute = DressIdRouteImport.update({id:'/dress/$id',path:'/dress/$id',getParentRoute:()=>rootRouteImport});
import { Route as FavoritesRouteImport } from './routes/favorites';
const FavoritesRoute = FavoritesRouteImport.update({id:'/favorites',path:'/favorites',getParentRoute:()=>rootRouteImport});
const rootRouteChildren = {
    FavoritesRoute,
    DressIdRoute,
    LoginRoute,
    AccountRoute,
    CartRoute,
    AdminRoute,

    IndexRoute: IndexRoute,
    DesignRoute: DesignRoute,
    ReadyDressesRoute: ReadyDressesRoute,
};

export const routeTree = rootRouteImport
    ._addFileChildren(rootRouteChildren)
    ._addFileTypes();