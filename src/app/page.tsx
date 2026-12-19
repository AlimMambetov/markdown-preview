import { getTree } from "@/lib/tree";
import { NodeList } from "@/components/NodeList";

export default function Home() {
  const tree = getTree();

  return (
    <main className="container home">
      <h1 className="home__title">Заметки</h1>
      <NodeList nodes={tree} />
    </main>
  );
}