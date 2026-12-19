import WorksRoute, { generateMetadata as meta } from './[...slug]/page';

// /works itself: the catch-all handles every deeper page (Refs DecodedOps/delivery#872).
export async function generateMetadata() {
  return meta({ params: Promise.resolve({ slug: [] }) });
}

export default function WorksHome() {
  return WorksRoute({ params: Promise.resolve({ slug: [] }) });
}
