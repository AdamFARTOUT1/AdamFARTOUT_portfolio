import { projects } from "../../data";
import { CaseStudy } from "../../components/ProjectHoverReveal";
export const dynamicParams = false;
export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = projects.find((p) => p.slug === slug);
  return { title: p.name, description: p.summary[0] };
}
export default async function Page({ params }) {
  const { slug } = await params;
  return <CaseStudy slug={slug} />;
}
