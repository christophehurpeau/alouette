import { Icon, type SVGIconElement } from "alouette";
import { BracketsCurlyRegularIcon } from "alouette-icons/phosphor-icons/BracketsCurly";
import { FileRegularIcon } from "alouette-icons/phosphor-icons/File";
import { FileCssRegularIcon } from "alouette-icons/phosphor-icons/FileCss";
import { FileHtmlRegularIcon } from "alouette-icons/phosphor-icons/FileHtml";
import { FileImageRegularIcon } from "alouette-icons/phosphor-icons/FileImage";
import { FileJsRegularIcon } from "alouette-icons/phosphor-icons/FileJs";
import { FileJsxRegularIcon } from "alouette-icons/phosphor-icons/FileJsx";
import { FileLockRegularIcon } from "alouette-icons/phosphor-icons/FileLock";
import { FileMdRegularIcon } from "alouette-icons/phosphor-icons/FileMd";
import { FilePyRegularIcon } from "alouette-icons/phosphor-icons/FilePy";
import { FileRsRegularIcon } from "alouette-icons/phosphor-icons/FileRs";
import { FileSqlRegularIcon } from "alouette-icons/phosphor-icons/FileSql";
import { FileSvgRegularIcon } from "alouette-icons/phosphor-icons/FileSvg";
import { FileTsRegularIcon } from "alouette-icons/phosphor-icons/FileTs";
import { FileTsxRegularIcon } from "alouette-icons/phosphor-icons/FileTsx";
import { FileTxtRegularIcon } from "alouette-icons/phosphor-icons/FileTxt";
import { FileVueRegularIcon } from "alouette-icons/phosphor-icons/FileVue";
import { GearSixRegularIcon } from "alouette-icons/phosphor-icons/GearSix";
import { PackageRegularIcon } from "alouette-icons/phosphor-icons/Package";
import { TerminalRegularIcon } from "alouette-icons/phosphor-icons/Terminal";
import { TestTubeRegularIcon } from "alouette-icons/phosphor-icons/TestTube";
import type { ReactNode } from "react";
import { type FileKind, getFileKind } from "./fileKind";

const glyphs: Record<FileKind, SVGIconElement> = {
  file: <FileRegularIcon />,
  typescript: <FileTsRegularIcon />,
  tsx: <FileTsxRegularIcon />,
  javascript: <FileJsRegularIcon />,
  jsx: <FileJsxRegularIcon />,
  json: <BracketsCurlyRegularIcon />,
  package: <PackageRegularIcon />,
  lock: <FileLockRegularIcon />,
  markdown: <FileMdRegularIcon />,
  css: <FileCssRegularIcon />,
  html: <FileHtmlRegularIcon />,
  image: <FileImageRegularIcon />,
  svg: <FileSvgRegularIcon />,
  config: <GearSixRegularIcon />,
  shell: <TerminalRegularIcon />,
  sql: <FileSqlRegularIcon />,
  python: <FilePyRegularIcon />,
  rust: <FileRsRegularIcon />,
  vue: <FileVueRegularIcon />,
  test: <TestTubeRegularIcon />,
  text: <FileTxtRegularIcon />,
};

export interface FileTypeIconProps {
  /** Only the path counts: the file is not read. */
  path: string;
  /** Square size in px. Defaults to 16. */
  size?: number;
}

/** The glyph of a file's type, known from its path. Decorative. */
export function FileTypeIcon({
  path,
  size = 16,
}: FileTypeIconProps): ReactNode {
  return (
    <Icon icon={glyphs[getFileKind(path)]} size={size} className="text-muted" />
  );
}
