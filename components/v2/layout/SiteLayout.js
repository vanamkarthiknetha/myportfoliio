import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Background from "@/components/v2/layout/Background";
import Navbar from "@/components/v2/layout/Navbar";
import Footer from "@/components/v2/layout/Footer";
import CommandMenu from "@/components/v2/layout/CommandMenu";

// Shared chrome for every page: background, fixed navbar (64px tall), footer, ⌘K menu and toasts. `posts` feeds the command menu.
const SiteLayout = ({ children, posts = [], mainClassName = "" }) => (
  <div className="dark relative min-h-screen overflow-x-clip bg-lk-bg0 font-sans text-lk-fg1 antialiased">
    <Background />
    <Navbar />
    <main className={`relative z-10 ${mainClassName}`}>{children}</main>
    <Footer />
    <CommandMenu posts={posts} />
    <ToastContainer />
  </div>
);

export default SiteLayout;
