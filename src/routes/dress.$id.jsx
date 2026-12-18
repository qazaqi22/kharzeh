import { createFileRoute } from '@tanstack/react-router';
import { ProductDetailsPage } from '@/components/tiraz/ProductDetailsPage';
export const Route = createFileRoute('/dress/$id')({
  head: () => ({meta:[{title:'Dress details | Aryam'}]}),
  component: DressRoute,
});
function DressRoute(){const {id}=Route.useParams();return <ProductDetailsPage key={id} id={id}/>;}
