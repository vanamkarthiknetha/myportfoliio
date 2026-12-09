import SiteLayout from "@/components/v2/layout/SiteLayout";

// Page shell for everything under /blog: the site chrome, offset below the
// 64px fixed navbar. SEO stays with each page.
const BlogLayout = ({ children, posts = [] }) => (
  <SiteLayout posts={posts} mainClassName="pt-16">
    {children}
  </SiteLayout>
);

export default BlogLayout;
