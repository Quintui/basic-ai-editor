"use client";

import {
  BlockquotePlugin,
  H1Plugin,
  H2Plugin,
  H3Plugin,
  H4Plugin,
  H5Plugin,
  H6Plugin,
  HorizontalRulePlugin,
} from "@platejs/basic-nodes/react";
import { ParagraphPlugin } from "platejs/react";

import { BlockquoteElement } from "@/components/ui/blockquote-node";
import {
  H1Element,
  H2Element,
  H3Element,
  H4Element,
  H5Element,
  H6Element,
} from "@/components/ui/heading-node";
import { HrElement } from "@/components/ui/hr-node";
import { ParagraphElement } from "@/components/ui/paragraph-node";

export const BasicBlocksKit = [
  ParagraphPlugin.withComponent(ParagraphElement),
  H1Plugin.configure({ node: { component: H1Element } }),
  H2Plugin.configure({ node: { component: H2Element } }),
  H3Plugin.configure({ node: { component: H3Element } }),
  H4Plugin.configure({ node: { component: H4Element } }),
  H5Plugin.configure({ node: { component: H5Element } }),
  H6Plugin.configure({ node: { component: H6Element } }),
  BlockquotePlugin.configure({ node: { component: BlockquoteElement } }),
  HorizontalRulePlugin.withComponent(HrElement),
];
