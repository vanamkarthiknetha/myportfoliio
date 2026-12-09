import { FaGithub, FaLinkedin } from "react-icons/fa6";
import { SiLeetcode } from "react-icons/si";
import { IoMdMail } from "react-icons/io";
import { SOCIAL_LINKS } from "@/components/v2/lib/constants";

// Icon row, as in LiveKit's footer "Keep in touch".
const SocialLinks = ({ size = "md", withCoding = false }) => {
  const sz = size === "sm" ? "h-8 w-8 text-sm" : "h-9 w-9 text-base";
  const items = [
    { href: SOCIAL_LINKS.github, Icon: FaGithub, label: "GitHub" },
    { href: SOCIAL_LINKS.linkedin, Icon: FaLinkedin, label: "LinkedIn" },
    { href: SOCIAL_LINKS.email, Icon: IoMdMail, label: "Email" },
    ...(withCoding
      ? [{ href: SOCIAL_LINKS.leetcode, Icon: SiLeetcode, label: "LeetCode" }]
      : []),
  ];
  return (
    <ul className="flex items-center gap-1.5">
      {items.map(({ href, Icon, label }) => (
        <li key={label}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className={`inline-flex items-center justify-center rounded-md text-lk-fg3 transition-colors duration-150 hover:bg-lk-bg2 hover:text-lk-fg0 ${sz}`}
          >
            <Icon />
          </a>
        </li>
      ))}
    </ul>
  );
};

export default SocialLinks;
