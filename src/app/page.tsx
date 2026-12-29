import { getTree } from "@/lib/tree";
import { NodeList } from "@/components/lists";
import { SITE } from "@/config/site";

export default function Home() {
  const tree = getTree();

  return (
    <main className="container home">
      <h1 className="home__title">{SITE.home.title}</h1>
      <NodeList nodes={tree} />
    </main>
  );
}