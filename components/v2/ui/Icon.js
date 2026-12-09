import {
  HiOutlineBriefcase,
  HiOutlineCube,
  HiOutlineSignal,
  HiOutlineSquare3Stack3D,
  HiOutlineBookOpen,
  HiOutlineDocumentText,
  HiOutlinePlayCircle,
  HiOutlineCodeBracket,
  HiOutlineEnvelope,
  HiOutlineChatBubbleLeftRight,
  HiOutlineArrowRight,
  HiOutlineArrowUpRight,
  HiOutlineCheck,
} from "react-icons/hi2";
import { FaGithub, FaLinkedin } from "react-icons/fa6";

// Name → icon map shared by menus, the command palette and cards.
const ICONS = {
  briefcase: HiOutlineBriefcase,
  cube: HiOutlineCube,
  wave: HiOutlineSignal,
  layers: HiOutlineSquare3Stack3D,
  book: HiOutlineBookOpen,
  doc: HiOutlineDocumentText,
  play: HiOutlinePlayCircle,
  code: HiOutlineCodeBracket,
  mail: HiOutlineEnvelope,
  chat: HiOutlineChatBubbleLeftRight,
  arrow: HiOutlineArrowRight,
  external: HiOutlineArrowUpRight,
  check: HiOutlineCheck,
  github: FaGithub,
  linkedin: FaLinkedin,
};

const Icon = ({ name, className = "" }) => {
  const C = ICONS[name] ?? HiOutlineArrowRight;
  return <C aria-hidden className={className} />;
};

export default Icon;
