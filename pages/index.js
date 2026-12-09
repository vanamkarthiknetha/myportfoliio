import V2Page from "@/components/v2/V2Page";
import { getAllPosts } from "@/lib/blog";

export default function Home({ posts }) {
  return <V2Page posts={posts} />;
}

export function getStaticProps() {
  return { props: { posts: getAllPosts() } };
}
