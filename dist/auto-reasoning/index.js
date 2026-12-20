// src/auto-reasoning/host.js
import z from "@deepseek-ai/schemastery";
import { createRequire, findPackageJSON } from "module";
import { readFile } from "fs/promises";
import { pathToFileURL } from "url";

// src/auto-reasoning/model-rules.js
var THREE = { low: "low", medium: "medium", high: "high" };
var FOUR = { ...THREE, xhigh: "xhigh" };
var FIVE = { ...FOUR, max: "max" };
var TOGGLE = { off: null, high: "high" };
var RESPONSES = ["openai-responses", "azure-openai-responses", "openai-codex-responses"];
var CHAT = "openai-completions";
var ANTHROPIC = "anthropic-messages";
var chat = (thinkingFormat, extra = {}) => ({ thinkingFormat, supportsReasoningEffort: false, ...extra });
var DEEPSEEK_LEVELS = { low: "low", high: "high", max: "max" };
var DEEPSEEK_CHAT = chat("deepseek", { supportsReasoningEffort: true, requiresReasoningContentOnAssistantMessages: true });
var deepseekV4 = (api, efforts = DEEPSEEK_LEVELS) => api === "openai-responses" ? { label: "DeepSeek V4 / V4.1", api, efforts: { off: "none", ...efforts }, family: "deepseek" } : { label: "DeepSeek V4 / V4.1", api: CHAT, efforts: { off: null, ...efforts }, compat: DEEPSEEK_CHAT, family: "deepseek" };
var boundary = "(?:$|-(?:\\d{8}|\\d{4}-\\d{2}-\\d{2}|\\d{4})(?:$|[-:@])|[-:@](?!\\d))";
var version = (id, pattern) => new RegExp("^(?:" + pattern + ")" + boundary).test(id);
var openaiSpecialized = /(?:^|-)(?:pro|chat|image|audio|realtime|search|transcribe|tts|embedding|codex|mini|nano|preview|cyber)(?:-|$)/;
var MODEL_TEMPLATES = [
  ["gpt-6.2-astra", "GPT-6.2 Astra", "OpenAI", "\u4F4E\u3001\u4E2D\u3001\u9AD8\u3001\u6781\u9AD8\u3001\u6700\u9AD8\u3002\u5DE5\u5177\u8C03\u7528\u4F7F\u7528 Responses \u63A5\u53E3\u3002"],
  ["gpt-6.2-sol", "GPT-6.2 Sol", "OpenAI", "\u4F4E\u3001\u4E2D\u3001\u9AD8\u3001\u6781\u9AD8\u3001\u6700\u9AD8\u3002\u5DE5\u5177\u8C03\u7528\u4F7F\u7528 Responses \u63A5\u53E3\u3002"],
  ["gpt-6-astra", "GPT-6 Astra", "OpenAI", "\u4E0D\u652F\u6301\u5173\u95ED\u6216\u6781\u4F4E\u3002\u5DE5\u5177\u8C03\u7528\u8BF7\u4F7F\u7528 Responses \u63A5\u53E3\u3002"],
  ["gpt-6.1-sol", "GPT-6.1 Sol", "OpenAI", "\u4E0D\u652F\u6301\u5173\u95ED\u6216\u6781\u4F4E\u3002\u5DE5\u5177\u8C03\u7528\u8BF7\u4F7F\u7528 Responses \u63A5\u53E3\u3002"],
  ["gpt-6.1-terra", "GPT-6.1 Terra", "OpenAI", "\u652F\u6301\u5173\u95ED\u53CA\u4E94\u6863\u63A8\u7406\u3002\u5DE5\u5177\u8C03\u7528\u8BF7\u4F7F\u7528 Responses \u63A5\u53E3\u3002"],
  ["gpt-6-sol", "GPT-6 Sol", "OpenAI", "\u652F\u6301\u5173\u95ED\u53CA\u4E94\u6863\u63A8\u7406\u3002\u5DE5\u5177\u8C03\u7528\u8BF7\u4F7F\u7528 Responses \u63A5\u53E3\u3002"],
  ["gpt-6-luna", "GPT-6 Luna", "OpenAI", "\u652F\u6301\u5173\u95ED\u53CA\u4E94\u6863\u63A8\u7406\uFF1B\u9700\u8981\u5DE5\u5177\u8C03\u7528\u65F6\u5EFA\u8BAE\u4F7F\u7528 Responses\u3002"],
  ["gpt-5.6-sol", "GPT-5.6 Sol", "OpenAI", "\u652F\u6301\u5173\u95ED\u53CA\u4E94\u6863\u63A8\u7406\u3002", ["gpt-5.6"]],
  ["gpt-5.6-terra", "GPT-5.6 Terra", "OpenAI"],
  ["gpt-5.6-luna", "GPT-5.6 Luna", "OpenAI", "\u652F\u6301\u5173\u95ED\u53CA\u4E94\u6863\u63A8\u7406\u3002"],
  ["gpt-5.5-pro", "GPT-5.5 Pro", "OpenAI", "\u5B98\u65B9 Responses \u63A5\u53E3\u652F\u6301\u4E2D\u3001\u9AD8\u3001\u6781\u9AD8\u3002"],
  ["gpt-5.5", "GPT-5.5", "OpenAI"],
  ["gpt-5.4-pro", "GPT-5.4 Pro", "OpenAI", "\u5B98\u65B9 Responses \u63A5\u53E3\u652F\u6301\u4E2D\u3001\u9AD8\u3001\u6781\u9AD8\u3002"],
  ["gpt-5.4", "GPT-5.4", "OpenAI"],
  ["gpt-5.4-mini", "GPT-5.4 Mini", "OpenAI", "\u652F\u6301\u5173\u95ED\u3001\u4F4E\u3001\u4E2D\u3001\u9AD8\u3001\u6781\u9AD8\u3002"],
  ["grok-4.7", "Grok 4.7", "xAI", "\u4F4E\u3001\u4E2D\u3001\u9AD8\u3001\u6781\u9AD8\uFF1B\u4E0D\u652F\u6301\u5173\u95ED\u6216\u6700\u9AD8\u3002", ["grok-4.6"]],
  ["grok-4.5", "Grok 4.5", "xAI", "\u4EC5\u4F4E\u3001\u4E2D\u3001\u9AD8\u4E09\u6863\u3002"],
  ["grok-4.3", "Grok 4.3", "xAI", "\u652F\u6301\u5173\u95ED\u53CA\u4F4E\u3001\u4E2D\u3001\u9AD8\u3002"],
  ["claude-opus-5", "Claude Opus 5 / Sonnet 5", "Claude", "\u4E94\u6863\u81EA\u9002\u5E94\u601D\u8003\u3002Anthropic Messages \u63A5\u53E3\u53EF\u5173\u95ED\u601D\u8003\u3002", ["claude-sonnet-5"]],
  ["claude-opus-5-5", "Claude Opus 5.5", "Claude", "\u59CB\u7EC8\u81EA\u9002\u5E94\u601D\u8003\uFF0C\u4E0D\u63D0\u4F9B\u5173\u95ED\u3002"],
  ["claude-sonnet-5-5", "Claude Sonnet 5.5", "Claude", "\u652F\u6301\u4E94\u6863\u81EA\u9002\u5E94\u601D\u8003\u3002"],
  ["claude-haiku-5-5", "Claude Haiku 5.5", "Claude", "\u652F\u6301\u4E94\u6863\u81EA\u9002\u5E94\u601D\u8003\u3002Anthropic Messages \u63A5\u53E3\u4E5F\u53EF\u5173\u95ED\u601D\u8003\u3002"],
  ["claude-fable-5-1", "Claude Fable 5 / 5.1", "Claude", "\u4E94\u6863\u81EA\u9002\u5E94\u601D\u8003\uFF0C\u4E0D\u63D0\u4F9B\u5173\u95ED\u3002", ["claude-fable-5"]],
  ["claude-fable-5-2", "Claude Fable / Mythos 5.2", "Claude", "\u4E94\u6863\u81EA\u9002\u5E94\u601D\u8003\uFF0C\u4E0D\u63D0\u4F9B\u5173\u95ED\u3002", ["claude-mythos-5-2"]],
  ["claude-opus-4-8", "Claude Opus 4.7 / 4.8", "Claude", "\u4E94\u6863\u81EA\u9002\u5E94\u601D\u8003\u3002Anthropic Messages \u63A5\u53E3\u53EF\u5173\u95ED\u601D\u8003\u3002", ["claude-opus-4-7"]],
  ["claude-opus-4-6", "Claude Opus 4.6", "Claude", "\u652F\u6301\u5173\u95ED\u53CA\u4F4E\u3001\u4E2D\u3001\u9AD8\u3001\u6700\u9AD8\uFF1B\u4E0D\u652F\u6301\u6781\u9AD8\u3002"],
  ["claude-sonnet-4-6", "Claude Sonnet 4.6", "Claude", "\u652F\u6301\u5173\u95ED\u53CA\u4F4E\u3001\u4E2D\u3001\u9AD8\u3001\u6700\u9AD8\uFF1B\u4E0D\u652F\u6301\u6781\u9AD8\u3002"],
  ["deepseek-flash", "DeepSeek V4.1 Flash\uFF081017\uFF09", "DeepSeek", "\u5B98\u65B9\u901A\u8FC7 deepseek-flash \u8C03\u7528 1017 \u7248\u672C\uFF0C\u652F\u6301\u5173\u95ED\u3001\u4F4E\u3001\u9AD8\u3001\u6700\u9AD8\u3002", ["deepseek-v4.1-flash"]],
  ["deepseek-v4-pro", "DeepSeek V4 Pro", "DeepSeek", "\u6B63\u5F0F\u7248\u652F\u6301\u5173\u95ED\u3001\u4F4E\u3001\u9AD8\u3001\u6700\u9AD8\u3002"],
  ["deepseek-v4-pro-0813", "DeepSeek V4 Pro\uFF080813\uFF09", "DeepSeek", "\u9002\u7528\u4E8E\u63D0\u4F9B 0813 \u5FEB\u7167\u7684\u63A5\u5165\u670D\u52A1\u3002", ["deepseek-v4-pro-20260813"]],
  ["deepseek-v4-flash", "DeepSeek V4 Flash", "DeepSeek", "\u652F\u6301\u5173\u95ED\u53CA\u4F4E\u3001\u9AD8\u3001\u6700\u9AD8\u3002\u5B98\u65B9\u65E7\u522B\u540D\u5DF2\u8F6C\u81F3 V4.1 Flash\u3002"],
  ["deepseek-v4-flash-0731", "DeepSeek V4 Flash\uFF080731\uFF09", "DeepSeek", "\u9002\u7528\u4E8E\u63D0\u4F9B 0731 \u5FEB\u7167\u7684\u63A5\u5165\u670D\u52A1\u3002", ["deepseek-v4-flash-20260731"]],
  ["kimi-k3.1-pro", "Kimi K3.1 Pro / Highspeed", "Kimi", "\u5B98\u65B9\u63A5\u53E3\u59CB\u7EC8\u601D\u8003\uFF0C\u4EC5\u652F\u6301\u4F4E\u3001\u9AD8\u3001\u6700\u9AD8\uFF1B\u767E\u70BC\u652F\u6301\u8303\u56F4\u5355\u72EC\u5904\u7406\u3002", ["kimi-k3.1-pro-highspeed", "k3.1-pro", "k3.1-pro-highspeed"]],
  ["kimi-k3", "Kimi K3", "Kimi", "\u652F\u6301\u4F4E\u3001\u9AD8\u3001\u6700\u9AD8\u3002", ["kimi-k3-256k", "k3", "k3-256k"]],
  ["kimi-for-coding", "Kimi K2.8 Preview\uFF08Kimi Code\uFF09", "Kimi", "\u5BF9\u5E94 Kimi Code \u7684 kimi-for-coding\uFF0C\u652F\u6301\u4F4E\u3001\u9AD8\u3001\u6700\u9AD8\u3002"],
  ["kimi-for-coding-highspeed", "Kimi K2.7 Code Highspeed", "Kimi", "\u56FA\u5B9A\u601D\u8003\uFF0C\u65E0\u53EF\u8C03\u6863\u4F4D\u3002\u5173\u95ED\u4F1A\u5207\u5230\u5176\u4ED6\u6A21\u578B\u3002"],
  ["kimi-k2.6", "Kimi K2.6", "Kimi", "\u4EC5\u63D0\u4F9B\u601D\u8003\u5F00\u5173\u3002"],
  ["kimi-k2.5", "Kimi K2.5", "Kimi", "\u4EC5\u63D0\u4F9B\u601D\u8003\u5F00\u5173\u3002"],
  ["glm-5.4", "GLM 5.4", "GLM", "\u59CB\u7EC8\u601D\u8003\uFF0C\u4EC5\u652F\u6301\u4F4E\u3001\u9AD8\u3001\u6700\u9AD8\u3002"],
  ["glm-5.3", "GLM 5.3", "GLM", "\u59CB\u7EC8\u601D\u8003\uFF0C\u4EC5\u652F\u6301\u4F4E\u3001\u9AD8\u3001\u6700\u9AD8\u3002"],
  ["glm-5.3-flash", "GLM 5.3 Flash / FlashX", "GLM", "\u59CB\u7EC8\u601D\u8003\uFF0C\u4EC5\u652F\u6301\u4F4E\u3001\u9AD8\u3001\u6700\u9AD8\u3002", ["glm-5.3-flashx"]],
  ["glm-5.2", "GLM 5.2", "GLM", "\u652F\u6301\u5173\u95ED\u3001\u9AD8\u3001\u6700\u9AD8\u3002"],
  ["glm-5.1", "GLM 5 / 5.1", "GLM", "\u4EC5\u63D0\u4F9B\u601D\u8003\u5F00\u5173\u3002", ["glm-5"]],
  ["qwen4-max", "Qwen4-Max", "Qwen", "\u652F\u6301\u5173\u95ED\u3001\u4F4E\u3001\u9AD8\u3001\u6781\u9AD8\u3002", ["qwen4-max-preview"]],
  ["qwen3.8-max", "Qwen 3.8 Max", "Qwen", "\u767E\u70BC\uFF1A\u5173\u95ED\u3001\u4F4E\u3001\u4E2D\u3001\u6781\u9AD8\u3002\u672C\u5730\u670D\u52A1\u4FDD\u7559\u539F\u751F\u601D\u8003\uFF0C\u4E0D\u53D1\u9001\u5173\u95ED\u5F00\u5173\u3002"],
  ["qwen3.8-flash", "Qwen 3.8 Flash", "Qwen", "\u767E\u70BC\uFF1A\u5173\u95ED\u3001\u4F4E\u3001\u4E2D\u3001\u6781\u9AD8\u3002\u672C\u5730\u670D\u52A1\u4FDD\u7559\u539F\u751F\u601D\u8003\u3002"],
  ["qwen3.7-plus", "Qwen 3.7 Plus / Max / Flash", "Qwen", "\u4EC5\u63D0\u4F9B\u601D\u8003\u5F00\u5173\uFF1B\u672C\u5730\u670D\u52A1\u4F7F\u7528\u804A\u5929\u6A21\u677F\u5F00\u5173\u3002", ["qwen3.7-max", "qwen3.7-flash"]],
  ["qwen3.5-27b", "Qwen 3.5 \u6DF7\u5408\u601D\u8003", "Qwen", "\u4EC5\u63D0\u4F9B\u601D\u8003\u5F00\u5173\uFF1B\u4E0D\u9002\u7528\u4E8E instruct\u3001embedding \u7B49\u4E13\u7528\u53D8\u4F53\u3002", ["qwen3.5-plus", "qwen3.5-flash"]],
  ["gemini-4-hydrogen", "Gemini 4 Hydrogen", "Gemini", "OpenAI \u517C\u5BB9 Chat\uFF1A\u4F4E\u3001\u4E2D\u3001\u9AD8\u3001\u6781\u9AD8\u3002"],
  ["gemini-4-neon", "Gemini 4 Neon", "Gemini", "OpenAI \u517C\u5BB9 Chat\uFF1A\u4F4E\u3001\u4E2D\u3001\u9AD8\u3001\u6781\u9AD8\u3002"],
  ["gemini-4-carbon", "Gemini 4 Carbon", "Gemini", "OpenAI \u517C\u5BB9 Chat\uFF1A\u4F4E\u3001\u4E2D\u3001\u9AD8\u3002"],
  ["gemini-4-argon", "Gemini 4 Argon", "Gemini", "OpenAI \u517C\u5BB9 Chat\uFF1A\u4F4E\u3001\u4E2D\u3001\u9AD8\u3002"],
  ["gemini-3.8-flash", "Gemini 3.8 Flash", "Gemini", "OpenAI \u517C\u5BB9 Chat\uFF1A\u4F4E\u3001\u4E2D\u3001\u9AD8\u3002\u5B98\u65B9 Gemini 3.7 Flash \u5DF2\u8F6C\u81F3\u6B64\u7248\u672C\u3002", ["gemini-3.7-flash"]],
  ["gemini-3.6-flash", "Gemini 3.6 Flash", "Gemini", "OpenAI \u517C\u5BB9 Chat\uFF1A\u6781\u4F4E\u3001\u4F4E\u3001\u4E2D\u3001\u9AD8\u3002\u5B98\u65B9 Gemini 3.5 Flash \u5DF2\u8F6C\u81F3\u6B64\u7248\u672C\u3002", ["gemini-3.5-flash"]],
  ["gemini-3.5-flash-lite", "Gemini 3.5 Flash-Lite", "Gemini", "OpenAI \u517C\u5BB9 Chat\uFF1A\u6781\u4F4E\u3001\u4F4E\u3001\u4E2D\u3001\u9AD8\u3002"],
  ["gemini-3.1-pro-preview", "Gemini 3.1 Pro", "Gemini", "\u4EC5\u9002\u7528\u4E8E OpenAI \u517C\u5BB9 Chat \u63A5\u53E3\uFF1B\u4F4E\u3001\u4E2D\u3001\u9AD8\u4E09\u6863\u3002"],
  ["gemini-3.1-flash-lite", "Gemini 3.1 Flash-Lite", "Gemini", "OpenAI \u517C\u5BB9 Chat\uFF1A\u6781\u4F4E\u3001\u4F4E\u3001\u4E2D\u3001\u9AD8\u3002", ["gemini-3.1-flash-lite-preview"]],
  ["MiniMax-M4", "MiniMax M4", "MiniMax", "\u59CB\u7EC8\u601D\u8003\uFF0C\u652F\u6301\u4F4E\u3001\u4E2D\u3001\u9AD8\u3001\u6781\u9AD8\u3001\u6700\u9AD8\u3002"],
  ["MiniMax-M3.1-Flash", "MiniMax M3.1 Flash", "MiniMax", "\u59CB\u7EC8\u601D\u8003\uFF0C\u652F\u6301\u4E94\u6863\u5F3A\u5EA6\uFF1B\u4E0D\u9002\u7528\u4E8E M3 \u6216 M2.x\u3002"],
  ["Ling-3.2-flash", "\u8682\u8681 Ling 3.2 Flash", "Ling", "\u4F7F\u7528 thinking.type \u542F\u7528\u6216\u5173\u95ED\u601D\u8003\u3002"],
  ["Ring-2.6-1T", "\u8682\u8681 Ring 2.6 1T", "Ling", "OpenAI \u517C\u5BB9 Chat\uFF1A\u9AD8\u3001\u6781\u9AD8\u4E24\u6863\uFF0C\u4F7F\u7528 reasoning.effort \u5B57\u6BB5\u3002"],
  ["step-5", "\u9636\u8DC3\u661F\u8FB0 Step 5", "StepFun", "Chat Completions \u548C Responses \u652F\u6301\u4F4E\u3001\u4E2D\u3001\u9AD8\u3001\u6781\u9AD8\u3001\u6700\u9AD8\u3002"],
  ["step-5-preview", "\u9636\u8DC3\u661F\u8FB0 Step 5 Preview", "StepFun", "Chat Completions \u652F\u6301\u4F4E\u3001\u4E2D\u3001\u9AD8\u3002"],
  ["step-3.7-flash", "\u9636\u8DC3\u661F\u8FB0 Step 3.7 Flash", "StepFun", "Chat Completions \u652F\u6301\u4F4E\u3001\u4E2D\u3001\u9AD8\u3002"],
  ["hy4", "\u817E\u8BAF\u6DF7\u5143 Hy4 / Hy4 Flash", "\u6DF7\u5143", "\u9002\u7528\u4E8E\u817E\u8BAF\u4E91 TokenHub \u7684 Chat Completions\u3002\u4EC5\u63D0\u4F9B\u9AD8\u548C\u5173\u95ED\u4E24\u6863\u3002", ["hy4-flash"]],
  ["doubao-seed-2-1-pro-260915", "\u8C46\u5305 Seed 2.1 Pro / Lite", "\u8C46\u5305", "\u706B\u5C71\u65B9\u821F Chat Completions \u548C Responses \u652F\u6301\u5173\u95ED\u3001\u4F4E\u3001\u4E2D\u3001\u9AD8\u3002", ["doubao-seed-2-1-lite-260915"]],
  ["mistral-large-4", "Mistral Large 4", "Mistral", "Chat Completions \u652F\u6301\u4F4E\u3001\u4E2D\u3001\u9AD8\u3002", ["mistral-large-4-0"]]
].map(([modelId, label, brand, description = "\u6309\u6240\u9009\u6A21\u578B\u7684\u5DF2\u77E5\u6863\u4F4D\u914D\u7F6E\u3002", aliases = []]) => ({ id: "model:" + modelId.toLowerCase(), modelId, label, brand, description, aliases }));
function matchesModelTemplate(template, entry) {
  const id = modelIdentity(entry);
  return [template.modelId, ...template.aliases].some((candidate) => {
    const name2 = candidate.toLowerCase();
    if (!id.startsWith(name2)) return false;
    return /^(?:-(?:\d{8}|\d{4}-\d{2}-\d{2}|\d{4}))?(?::(?:free|nitro|floor))?$/.test(id.slice(name2.length));
  });
}
function modelIdentity(entry) {
  const id = typeof entry === "string" ? entry : entry?.id;
  return typeof id === "string" ? id.split("/").at(-1).toLowerCase() : "";
}
function endpointKind(profile) {
  let host;
  try {
    host = new URL(profile.baseURL).hostname.toLowerCase();
  } catch {
    return "";
  }
  const domain = (name2) => host === name2 || host.endsWith("." + name2);
  if (domain("openrouter.ai")) return "openrouter";
  if (domain("together.ai") || domain("together.xyz")) return "together";
  if (domain("dashscope.aliyuncs.com") || domain("maas.aliyuncs.com") || domain("qwencloudapi.com")) return "qwen";
  if (domain("bigmodel.cn") || domain("z.ai")) return "zai";
  if (domain("moonshot.ai") || domain("moonshot.cn") || domain("kimi.ai") || domain("deepseek.com")) return "deepseek";
  if (host === "localhost" || host === "[::1]" || /^127\./.test(host) || /^10\./.test(host) || /^192\.168\./.test(host) || /^172\.(?:1[6-9]|2\d|3[01])\./.test(host)) return "local";
  return "";
}
function modelRule(profile, entry) {
  const id = modelIdentity(entry);
  const endpoint = endpointKind(profile);
  let rule;
  if (!openaiSpecialized.test(id) && version(id, "gpt-6\\.2-(?:astra|sol)")) rule = { label: "GPT-6.2 Astra / Sol", api: "openai-responses", efforts: FIVE, family: "openai" };
  else if (!openaiSpecialized.test(id) && version(id, "gpt-6-astra|gpt-6\\.1-sol")) rule = { label: "GPT-6 Astra / GPT-6.1 Sol", api: "openai-responses", efforts: FIVE, family: "openai" };
  else if (!openaiSpecialized.test(id) && version(id, "gpt-6-sol|gpt-6-luna|gpt-6\\.1-terra")) rule = { label: "GPT-6 Sol / Luna / GPT-6.1 Terra", api: "openai-responses", efforts: { off: "none", ...FIVE }, family: "openai" };
  else if (version(id, "gpt-5(?:\\.3)?-chat-latest")) rule = { label: "OpenAI \u975E\u63A8\u7406\u804A\u5929\u6A21\u578B", api: "openai-responses", efforts: false, family: "openai" };
  else if (version(id, "gpt-5\\.2-chat-latest")) rule = { label: "GPT-5.2 Chat", api: "openai-responses", efforts: { medium: "medium", xhigh: "xhigh" }, family: "openai" };
  else if (version(id, "gpt-5-pro")) rule = { label: "GPT-5 Pro", api: "openai-responses", efforts: { high: "high" }, family: "openai" };
  else if (version(id, "gpt-5\\.[245]-pro")) rule = { label: "GPT-5 Pro \u4E09\u6863", api: "openai-responses", efforts: { medium: "medium", high: "high", xhigh: "xhigh" }, family: "openai" };
  else if (version(id, "gpt-5\\.3-codex-spark")) rule = { label: "GPT-5.3 Codex Spark", api: "openai-responses", efforts: FOUR, family: "openai" };
  else if (version(id, "gpt-5\\.3-codex|gpt-5\\.4-(?:mini|nano)")) rule = { label: "OpenAI \u5DF2\u77E5\u63A8\u7406\u6A21\u578B", api: "openai-responses", efforts: { off: "none", ...FOUR }, family: "openai" };
  else if (version(id, "gpt-5-(?:mini|nano)")) rule = { label: "GPT-5 Mini / Nano", api: "openai-responses", efforts: { minimal: "minimal", ...THREE }, family: "openai" };
  else if (!openaiSpecialized.test(id) && version(id, "gpt-5\\.6(?:-(?:sol|luna|terra))?")) rule = { label: "GPT-5.6 \u63A8\u7406\u6A21\u578B", api: "openai-responses", efforts: { off: "none", ...FIVE }, family: "openai" };
  else if (version(id, "o1-pro|o3-(?:mini|pro)|o4-mini")) rule = { label: "OpenAI o \u7CFB\u5217\u63A8\u7406\u6A21\u578B", api: "openai-responses", efforts: THREE, family: "openai" };
  else if (version(id, "gpt-daybreak-(?:blue|red)")) rule = { label: "GPT Daybreak", api: "openai-responses", efforts: { off: "none", ...FIVE }, family: "openai" };
  else if (version(id, "gpt-oss-(?:120b|20b)")) rule = { label: "GPT-OSS \u5F00\u6E90\u63A8\u7406", api: CHAT, efforts: THREE, compat: chat("openai", { supportsReasoningEffort: true }), family: "gpt-oss" };
  else if (version(id, "grok-4\\.[67]")) rule = { label: "Grok 4.6 / 4.7", api: "openai-responses", efforts: FOUR, family: "openai" };
  else if (version(id, "grok-4\\.5")) rule = { label: "Grok 4.5", api: "openai-responses", efforts: THREE, family: "openai" };
  else if (version(id, "grok-4\\.3")) rule = { label: "Grok 4.3", api: "openai-responses", efforts: { off: "none", ...THREE }, family: "openai" };
  else if (!openaiSpecialized.test(id) && version(id, "gpt-5")) rule = { label: "GPT-5", api: "openai-responses", efforts: { minimal: "minimal", ...THREE }, family: "openai" };
  else if (!openaiSpecialized.test(id) && version(id, "gpt-5\\.1")) rule = { label: "GPT-5.1", api: "openai-responses", efforts: { off: "none", ...THREE }, family: "openai" };
  else if (!openaiSpecialized.test(id) && version(id, "gpt-5\\.[245]")) rule = { label: "OpenAI \u5DF2\u77E5\u63A8\u7406\u6A21\u578B", api: "openai-responses", efforts: { off: "none", ...FOUR }, family: "openai" };
  else if (!openaiSpecialized.test(id) && /^(?:gpt-(?:[5-9](?:\.|-)|[1-9]\d)|o[1-9](?:-|$))/.test(id)) rule = { label: "OpenAI \u63A8\u7406\u6A21\u578B\u7CFB\u5217", api: "openai-responses", efforts: THREE, family: "openai", inferred: true };
  else if (version(id, "claude-(?:opus|sonnet)-5(?:-5)?|claude-opus-4-[78]|claude-haiku-5-5|claude-(?:fable|mythos)-5(?:-[12])?")) rule = { label: "Claude \u81EA\u9002\u5E94\u4E94\u6863", api: ANTHROPIC, efforts: FIVE, compat: { forceAdaptiveThinking: true }, family: "anthropic" };
  else if (version(id, "claude-(?:opus|sonnet)-4-6")) rule = { label: "Claude 4.6 \u81EA\u9002\u5E94", api: ANTHROPIC, efforts: { off: null, ...THREE, max: "max" }, compat: { forceAdaptiveThinking: true }, family: "anthropic" };
  else if (version(id, "claude-(?:opus|sonnet|haiku)-4-5|claude-(?:opus|sonnet)-4(?:-[01])?|claude-3-7-sonnet")) rule = { label: "Claude \u6269\u5C55\u601D\u8003\u9884\u7B97", api: ANTHROPIC, efforts: { off: null, minimal: "minimal", ...THREE }, compat: { forceAdaptiveThinking: false }, family: "anthropic" };
  else if (version(id, "deepseek-v4-flash-(?:0731|20260731)|deepseek-v4-pro-(?:0813|20260813)")) rule = deepseekV4(profile.api);
  else if (version(id, "deepseek-v4-(?:flash|pro)-\\d{4}")) rule = { label: "DeepSeek V4 \u65E5\u671F\u5FEB\u7167", api: CHAT, efforts: { off: null, high: "high", max: "max" }, compat: DEEPSEEK_CHAT, family: "deepseek" };
  else if (version(id, "deepseek-v4-pro") && (endpoint === "qwen" || id.startsWith("deepseek-v4-pro-"))) rule = deepseekV4(profile.api, { high: "high", max: "max" });
  else if (version(id, "deepseek-v4\\.1-flash|deepseek-v4-flash|deepseek-v4-pro|deepseek-flash")) rule = deepseekV4(profile.api);
  else if (version(id, "kimi-k3(?:-256k)?|k3(?:-256k)?|(?:kimi-)?k3\\.1-pro|kimi-for-coding(?!-highspeed)")) {
    const label = id.startsWith("kimi-for-coding") ? "Kimi K2.8 Preview" : /k3\.1-pro/.test(id) ? "Kimi K3.1 Pro" : "Kimi K3";
    const efforts = { low: "low", high: "high", max: "max" };
    rule = profile.api === "openai-responses" ? { label, api: "openai-responses", efforts, family: "kimi" } : { label, api: CHAT, efforts, compat: chat("openai", { supportsReasoningEffort: true, requiresReasoningContentOnAssistantMessages: true }), family: "kimi" };
  } else if (version(id, "kimi-for-coding-highspeed")) rule = { label: "Kimi K2.7 Code Highspeed", api: CHAT, efforts: { high: "high" }, compat: chat("deepseek", { requiresReasoningContentOnAssistantMessages: true }), family: "kimi" };
  else if (version(id, "minimax-m4|minimax-m3\\.1-flash")) rule = { label: id.startsWith("minimax-m4") ? "MiniMax M4" : "MiniMax M3.1 Flash", api: CHAT, efforts: FIVE, compat: chat("openai", { supportsReasoningEffort: true, requiresReasoningContentOnAssistantMessages: true }), family: "minimax" };
  else if (id.startsWith("gemini-") && !/(?:^|-)(?:audio|embedding|image|live|transcribe|tts)(?:-|$)/.test(id)) {
    const geminiEfforts = version(id, "gemini-4-(?:hydrogen|neon)") ? FOUR : version(id, "gemini-4-(?:carbon|argon)|gemini-3\\.8-flash|gemini-3\\.7-flash|gemini-3\\.1-pro-preview") ? THREE : version(id, "gemini-3\\.6-flash|gemini-3\\.5-flash(?:-lite)?|gemini-3\\.1-flash-lite|gemini-3-flash-preview") ? { minimal: "minimal", ...THREE } : void 0;
    if (geminiEfforts) rule = {
      label: "Gemini OpenAI \u517C\u5BB9\u63A5\u53E3",
      api: CHAT,
      efforts: geminiEfforts,
      compat: chat("openai", { supportsReasoningEffort: true }),
      family: "google"
    };
  } else if (version(id, "deepseek-v3\\.[12]|kimi-k2\\.[567]")) rule = { label: "DeepSeek / Kimi \u601D\u8003\u5F00\u5173", api: CHAT, efforts: TOGGLE, compat: chat("deepseek", { requiresReasoningContentOnAssistantMessages: true }), family: "deepseek" };
  else if (version(id, "ring-2\\.6-1t")) rule = { label: "\u8682\u8681 Ring 2.6 1T", api: CHAT, efforts: { high: "high", xhigh: "xhigh" }, compat: chat("openrouter"), family: "ant" };
  else if (version(id, "ling-3\\.2-flash")) rule = { label: "\u8682\u8681 Ling 3.2 Flash", api: CHAT, efforts: TOGGLE, compat: chat("deepseek"), family: "ant" };
  else if (version(id, "glm-5\\.[34]")) rule = { label: "GLM 5.3 / 5.4 \u56FA\u5B9A\u601D\u8003", api: CHAT, efforts: { low: "low", high: "high", max: "max" }, compat: chat("zai", { supportsReasoningEffort: true, requiresReasoningContentOnAssistantMessages: true }), family: "zai" };
  else if (version(id, "glm-5\\.2")) rule = { label: "GLM 5.2 \u601D\u8003\u5F3A\u5EA6", api: CHAT, efforts: { off: "none", high: "high", max: "max" }, compat: chat("zai", { supportsReasoningEffort: true, requiresReasoningContentOnAssistantMessages: true }), family: "zai" };
  else if (version(id, "glm-5(?:\\.1)?|glm-4\\.[567]")) rule = { label: "GLM \u601D\u8003\u5F00\u5173", api: CHAT, efforts: TOGGLE, compat: chat("zai", { requiresReasoningContentOnAssistantMessages: true }), family: "zai" };
  else if (version(id, "step-5-preview|step-3\\.7-flash")) rule = { label: id.startsWith("step-5") ? "Step 5 Preview" : "Step 3.7 Flash", api: CHAT, efforts: THREE, compat: chat("openai", { supportsReasoningEffort: true }), family: "stepfun" };
  else if (version(id, "step-5")) rule = profile.api === "openai-responses" ? { label: "Step 5", api: "openai-responses", efforts: FIVE, family: "stepfun" } : { label: "Step 5", api: CHAT, efforts: FIVE, compat: chat("openai", { supportsReasoningEffort: true }), family: "stepfun" };
  else if (endpoint !== "local" && version(id, "hy4-flash|hy4(?!-preview)")) rule = { label: "\u6DF7\u5143 Hy4", api: CHAT, efforts: { off: "no_think", high: "high" }, compat: chat("openai", { supportsReasoningEffort: true, requiresReasoningContentOnAssistantMessages: true }), family: "hunyuan" };
  else if (version(id, "doubao-seed-2-1-(?:pro|lite)-260915")) {
    const efforts = { off: "none", ...THREE };
    rule = profile.api === "openai-responses" ? { label: "\u8C46\u5305 Seed 2.1", api: "openai-responses", efforts, family: "doubao" } : { label: "\u8C46\u5305 Seed 2.1", api: CHAT, efforts, compat: chat("openai", { supportsReasoningEffort: true }), family: "doubao" };
  } else if (version(id, "mistral-large-4(?:-0)?")) rule = { label: "Mistral Large 4", api: CHAT, efforts: THREE, compat: chat("openai", { supportsReasoningEffort: true }), family: "mistral" };
  else if (version(id, "qwen4-max(?:-preview)?")) {
    const efforts = { low: "low", high: "high", xhigh: "xhigh" };
    rule = profile.api === "openai-responses" ? { label: "Qwen4-Max", api: "openai-responses", efforts: { off: "none", ...efforts }, family: "qwen" } : { label: "Qwen4-Max", api: CHAT, efforts: { off: null, ...efforts }, compat: chat("qwen", { supportsReasoningEffort: true }), family: "qwen" };
  } else if (/^qwen(?:3(?:\.[5-8])?|4)(?:[-.:]|$)/.test(id) && !/(?:caption|embedding|rerank|guard|instruct|thinking)/.test(id)) {
    if (/^qwen3\.8(?:[-.:]|$)/.test(id)) {
      rule = {
        label: endpoint === "local" ? "Qwen 3.8 \u672C\u5730\u4E09\u6863" : "Qwen 3.8 \u601D\u8003\u5F3A\u5EA6",
        api: CHAT,
        efforts: { ...endpoint === "local" ? {} : { off: null }, low: "low", medium: "medium", xhigh: "xhigh" },
        compat: chat(endpoint === "local" ? "openai" : "qwen", { supportsReasoningEffort: true, supportsThinkingTokenBudget: false }),
        family: "qwen"
      };
    } else rule = {
      label: endpoint === "local" ? "Qwen \u672C\u5730\u804A\u5929\u6A21\u677F" : "Qwen \u601D\u8003\u5F00\u5173",
      api: CHAT,
      efforts: TOGGLE,
      compat: endpoint === "local" ? chat("chat-template", { chatTemplateKwargs: { enable_thinking: { $var: "thinking.enabled" } } }) : chat("qwen"),
      family: "qwen",
      inferred: endpoint !== "qwen" && endpoint !== "local"
    };
  }
  if (!rule) return void 0;
  const serviceChat = ["openrouter", "together", "qwen"].includes(endpoint);
  const api = profile.api ?? (serviceChat ? CHAT : rule.api);
  if (rule.family === "openai") {
    if (api === CHAT) {
      if (version(id, "gpt-5\\.[245]-pro") && endpoint !== "openrouter") return void 0;
      rule = { ...rule, compat: chat("openai", { supportsReasoningEffort: true }) };
    } else if (!RESPONSES.includes(api)) return void 0;
  } else if (api !== rule.api && !(api === CHAT && serviceChat)) return void 0;
  if (api === ANTHROPIC && version(id, "claude-haiku-5-5|claude-opus-5(?!-5)|claude-sonnet-5(?!-5)|claude-opus-4-[78]")) rule = { ...rule, efforts: { off: null, ...FIVE } };
  if (api === CHAT && endpoint === "openrouter") rule = { ...rule, compat: chat("openrouter"), efforts: rule.efforts === false ? false : Object.fromEntries(Object.entries(rule.efforts).map(([key, value]) => [key, key === "off" ? "none" : value])) };
  else if (api === CHAT && endpoint === "together") rule = { ...rule, efforts: rule.efforts === false ? false : Object.hasOwn(rule.efforts, "off") ? TOGGLE : { high: "high" }, compat: chat("together") };
  else if (api === CHAT && endpoint === "qwen" && !["openai", "qwen"].includes(rule.family)) {
    if (rule.family === "kimi" && !version(id, "kimi-for-coding(?:-highspeed)?")) rule = { ...rule, efforts: { off: null, ...THREE, max: "max" }, compat: chat("qwen", { supportsReasoningEffort: true, requiresReasoningContentOnAssistantMessages: true }) };
    else if (["deepseek", "zai"].includes(rule.family)) rule = {
      ...rule,
      efforts: Object.fromEntries(Object.entries(rule.efforts).map(([key, value]) => [key, key === "off" ? null : value])),
      compat: chat("qwen", { supportsReasoningEffort: rule.compat?.supportsReasoningEffort ?? false, requiresReasoningContentOnAssistantMessages: true })
    };
    else return void 0;
  }
  return { ...rule, api };
}

// src/auto-reasoning/policy.js
var LEVELS = ["off", "minimal", "low", "medium", "high", "xhigh", "max"];
var LABELS = { off: "\u5173\u95ED", minimal: "\u6781\u4F4E", low: "\u4F4E", medium: "\u4E2D", high: "\u9AD8", xhigh: "\u6781\u9AD8", max: "\u6700\u9AD8" };
var THREE2 = { low: "low", medium: "medium", high: "high" };
var FOUR2 = { ...THREE2, xhigh: "xhigh" };
var FIVE2 = { ...FOUR2, max: "max" };
var TOGGLE2 = { off: null, high: "high" };
var BUDGET = { off: null, minimal: "minimal", ...THREE2 };
var RESPONSES_APIS = ["openai-responses", "azure-openai-responses", "openai-codex-responses"];
var completions = (format, extra = {}) => ({
  thinkingFormat: format,
  supportsReasoningEffort: false,
  supportsThinkingTokenBudget: false,
  requiresReasoningContentOnAssistantMessages: false,
  chatTemplateKwargs: {},
  chatTemplateArgs: {},
  ...extra
});
var PRESETS = {
  openai: { label: "OpenAI Chat \u4E09\u6863", description: "\u9002\u7528\u4E8E\u652F\u6301 low\u3001medium\u3001high \u7684 Chat Completions \u63A5\u53E3\u3002", efforts: THREE2, compat: completions("openai", { supportsReasoningEffort: true }), api: "openai-completions" },
  "openai-xhigh": { label: "OpenAI Chat \u56DB\u6863\uFF08\u542B xhigh\uFF09", description: "\u63A5\u53E3\u9700\u989D\u5916\u652F\u6301 xhigh\u3002", efforts: FOUR2, compat: completions("openai", { supportsReasoningEffort: true }), api: "openai-completions" },
  "openai-max": { label: "OpenAI Chat \u4E94\u6863\uFF08\u542B max\uFF09", description: "\u9002\u7528\u4E8E\u660E\u786E\u652F\u6301 low \u81F3 max \u7684\u6A21\u578B\u6216\u4E2D\u8F6C\u63A5\u53E3\u3002", efforts: FIVE2, compat: completions("openai", { supportsReasoningEffort: true }), api: "openai-completions" },
  "openai-none": { label: "OpenAI Chat \u53EF\u5173\u95ED / \u6781\u4F4E / \u56DB\u6863", description: "\u63A5\u53E3\u9700\u652F\u6301 none\u3001minimal \u53CA xhigh\u3002", efforts: { off: "none", minimal: "minimal", ...FOUR2 }, compat: completions("openai", { supportsReasoningEffort: true }), api: "openai-completions" },
  "responses-basic": { label: "Responses \u4E09\u6863", description: "\u9002\u7528\u4E8E\u652F\u6301 low\u3001medium\u3001high \u7684 Responses \u63A5\u53E3\u3002", efforts: THREE2, api: "openai-responses", apis: RESPONSES_APIS },
  responses: { label: "Responses \u56DB\u6863\uFF08\u542B xhigh\uFF09", description: "\u63A5\u53E3\u9700\u989D\u5916\u652F\u6301 xhigh\u3002", efforts: FOUR2, api: "openai-responses", apis: RESPONSES_APIS },
  "responses-max": { label: "Responses \u4E94\u6863\uFF08\u542B max\uFF09", description: "\u9002\u7528\u4E8E\u660E\u786E\u652F\u6301 low \u81F3 max \u7684\u6A21\u578B\u6216\u4E2D\u8F6C\u63A5\u53E3\u3002", efforts: FIVE2, api: "openai-responses", apis: RESPONSES_APIS },
  "responses-none": { label: "Responses \u53EF\u5173\u95ED / \u6781\u4F4E / \u56DB\u6863", description: "\u63A5\u53E3\u9700\u652F\u6301 none\u3001minimal \u53CA xhigh\u3002", efforts: { off: "none", minimal: "minimal", ...FOUR2 }, api: "openai-responses", apis: RESPONSES_APIS },
  deepseek: { label: "DeepSeek \u601D\u8003\u5F00\u5173 / \u9AD8\u3001\u6700\u9AD8", description: "\u9002\u7528\u4E8E\u652F\u6301 high\u3001max \u548C\u601D\u8003\u5F00\u5173\u7684 DeepSeek \u517C\u5BB9\u63A5\u53E3\u3002", efforts: { off: null, high: "high", max: "max" }, compat: completions("deepseek", { supportsReasoningEffort: true, requiresReasoningContentOnAssistantMessages: true }), api: "openai-completions" },
  "deepseek-flash": { label: "DeepSeek \u601D\u8003\u5F00\u5173 / \u4F4E\u3001\u9AD8\u3001\u6700\u9AD8", description: "\u9002\u7528\u4E8E\u652F\u6301 low\u3001high\u3001max \u548C\u601D\u8003\u5F00\u5173\u7684 DeepSeek \u517C\u5BB9\u63A5\u53E3\u3002", efforts: { off: null, low: "low", high: "high", max: "max" }, compat: completions("deepseek", { supportsReasoningEffort: true, requiresReasoningContentOnAssistantMessages: true }), api: "openai-completions" },
  "deepseek-toggle": { label: "DeepSeek / Kimi \u601D\u8003\u5F00\u5173", description: "\u53EA\u53D1\u9001\u601D\u8003\u5F00\u5173\uFF0C\u4E0D\u53D1\u9001 reasoning_effort\u3002", efforts: TOGGLE2, compat: completions("deepseek", { requiresReasoningContentOnAssistantMessages: true }), api: "openai-completions" },
  "anthropic-adaptive": { label: "Claude \u81EA\u9002\u5E94\u56DB\u6863\uFF08\u542B max\uFF09", description: "\u9002\u7528\u4E8E\u652F\u6301 adaptive thinking \u7684 Claude \u6A21\u578B\u6216\u517C\u5BB9\u63A5\u53E3\u3002", efforts: { off: null, ...THREE2, max: "max" }, compat: { forceAdaptiveThinking: true }, api: "anthropic-messages" },
  "anthropic-xhigh": { label: "Claude \u81EA\u9002\u5E94\u4E94\u6863\uFF08\u542B xhigh / max\uFF09", description: "\u6A21\u578B\u6216\u4E2D\u8F6C\u63A5\u53E3\u9700\u660E\u786E\u652F\u6301 xhigh\u3002", efforts: { off: null, ...FIVE2 }, compat: { forceAdaptiveThinking: true }, api: "anthropic-messages" },
  "anthropic-budget": { label: "Claude \u4F20\u7EDF\u601D\u8003\u9884\u7B97", description: "\u9002\u7528\u4E8E\u4F7F\u7528 budget_tokens \u7684\u4F20\u7EDF\u6269\u5C55\u601D\u8003\u63A5\u53E3\u3002", efforts: BUDGET, compat: { forceAdaptiveThinking: false }, api: "anthropic-messages" },
  "zai-toggle": { label: "GLM / \u667A\u8C31 \u601D\u8003\u5F00\u5173", description: "\u53D1\u9001 thinking \u5F00\u5173\u5E76\u4FDD\u7559\u63A8\u7406\u5185\u5BB9\uFF0C\u4E0D\u53D1\u9001\u5F3A\u5EA6\u3002", efforts: TOGGLE2, compat: completions("zai", { requiresReasoningContentOnAssistantMessages: true }), api: "openai-completions" },
  "qwen-toggle": { label: "Qwen / \u767E\u70BC \u601D\u8003\u5F00\u5173", description: "\u9002\u7528\u4E8E\u4F7F\u7528 enable_thinking \u7684\u63A5\u53E3\u3002", efforts: TOGGLE2, compat: completions("qwen"), api: "openai-completions" },
  "qwen-budget": { label: "Qwen / \u767E\u70BC \u601D\u8003\u9884\u7B97", description: "\u9002\u7528\u4E8E\u540C\u65F6\u652F\u6301 enable_thinking \u548C thinking_budget \u7684\u63A5\u53E3\u3002", efforts: BUDGET, compat: completions("qwen", { supportsThinkingTokenBudget: true, thinkingTokenBudgetField: "thinking_budget" }), api: "openai-completions" },
  "qwen-chat-template": { label: "Qwen \u672C\u5730\u670D\u52A1\uFF08\u4FDD\u7559\u601D\u8003\uFF09", description: "\u9002\u7528\u4E8E\u652F\u6301 chat_template_kwargs \u4E0E preserve_thinking \u7684\u672C\u5730\u670D\u52A1\u3002", efforts: TOGGLE2, compat: completions("qwen-chat-template"), api: "openai-completions" },
  "string-thinking": { label: "\u901A\u7528\u5B57\u7B26\u4E32\u601D\u8003\uFF08thinking\uFF09", description: "\u901A\u8FC7\u9876\u5C42 thinking \u5B57\u7B26\u4E32\u53D1\u9001\u6863\u4F4D\uFF0C\u9002\u7528\u4E8E\u81EA\u5E26\u8BE5\u53C2\u6570\u7684\u63A8\u7406\u670D\u52A1\u3002", efforts: { off: "none", ...THREE2 }, compat: completions("string-thinking"), api: "openai-completions" },
  "ant-ling": { label: "\u8682\u8681 Ring / Ling \u4E24\u6863", description: "\u901A\u8FC7\u9876\u5C42 reasoning.effort \u53D1\u9001\u5F3A\u5EA6\uFF1B\u4EC5\u9AD8\u3001\u6781\u9AD8\u4E24\u6863\u3002", efforts: { high: "high", xhigh: "xhigh" }, compat: completions("openrouter"), api: "openai-completions" },
  "chat-template": { label: "vLLM / SGLang \u601D\u8003\u5F00\u5173", description: "\u901A\u8FC7 chat_template_kwargs.enable_thinking \u5207\u6362\u3002", efforts: TOGGLE2, compat: completions("chat-template", { chatTemplateKwargs: { enable_thinking: { $var: "thinking.enabled" } } }), api: "openai-completions" },
  "chat-template-budget": { label: "vLLM / SGLang \u601D\u8003\u9884\u7B97", description: "\u670D\u52A1\u7AEF\u6A21\u677F\u9700\u652F\u6301 thinking_budget \u53C2\u6570\u3002", efforts: BUDGET, compat: completions("chat-template", { chatTemplateKwargs: { enable_thinking: { $var: "thinking.enabled" }, thinking_budget: { $var: "thinking.budget", omitWhenOff: true } } }), api: "openai-completions" },
  openrouter: { label: "OpenRouter \u56DB\u6863 / \u5173\u95ED", description: "\u901A\u8FC7\u5D4C\u5957 reasoning.effort \u53D1\u9001\u5F3A\u5EA6\uFF1B\u5177\u4F53\u6863\u4F4D\u4EE5\u6240\u9009\u6A21\u578B\u4E3A\u51C6\u3002", efforts: { off: "none", ...FOUR2 }, compat: completions("openrouter"), api: "openai-completions" },
  "together-toggle": { label: "Together \u601D\u8003\u5F00\u5173", description: "\u9002\u7528\u4E8E\u4F7F\u7528 reasoning.enabled \u7684\u63A5\u53E3\u3002", efforts: TOGGLE2, compat: completions("together"), api: "openai-completions" },
  baseten: { label: "Baseten \u601D\u8003\u5F00\u5173 / \u4E09\u6863", description: "\u63A5\u53E3\u9700\u652F\u6301 chat_template_args.enable_thinking \u4E0E reasoning_effort\u3002", efforts: { off: null, ...THREE2 }, compat: completions("baseten", { supportsReasoningEffort: true, chatTemplateArgs: { enable_thinking: { $var: "thinking.enabled" } } }), api: "openai-completions" },
  disabled: { label: "\u4E0D\u652F\u6301\u63A8\u7406", description: "\u5173\u95ED\u672C\u6A21\u578B\u7684\u63A8\u7406\u80FD\u529B\u58F0\u660E\u3002", efforts: false }
};
var REASONING_COMPAT_KEYS = ["thinkingFormat", "supportsReasoningEffort", "requiresReasoningContentOnAssistantMessages", "thinkingTokenBudgetField", "supportsThinkingTokenBudget", "forceAdaptiveThinking", "chatTemplateKwargs", "chatTemplateArgs"];
var isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
var asModel = (entry) => typeof entry === "string" ? { id: entry } : entry;
var sameValue = (a, b) => {
  if (Object.is(a, b)) return true;
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((value, index) => sameValue(value, b[index]));
  if (!isObject(a) || !isObject(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => Object.hasOwn(b, key) && sameValue(a[key], b[key]));
};
function compatiblePresets(api) {
  return Object.entries(PRESETS).filter(([, preset]) => !api || !preset.api || (preset.apis ?? [preset.api]).includes(api));
}
function modelPresets(profile, entry) {
  const actual = modelRule(profile, entry);
  const identity = modelIdentity(entry).split(":")[0];
  const transport = endpointKind(profile);
  const entries = MODEL_TEMPLATES.flatMap((template) => {
    const rule = modelRule(profile, template.modelId);
    if (!rule) return [];
    const compat = rule.api === "openai-completions" ? completions(rule.compat?.thinkingFormat ?? "openai", rule.compat) : rule.compat;
    const note = transport === "together" ? "\u5F53\u524D Together \u63A5\u53E3\u4EC5\u914D\u7F6E\u601D\u8003\u5F00\u5173\uFF0C\u4E0D\u63D0\u4F9B\u5206\u6863\u3002" : transport === "openrouter" ? "\u4F7F\u7528 OpenRouter \u7684 reasoning.effort \u53C2\u6570\u3002" : transport === "qwen" ? "\u4F7F\u7528\u767E\u70BC\u7684\u6A21\u578B\u6863\u4F4D\u4E0E enable_thinking \u53C2\u6570\u3002" : "";
    return [[template.id, {
      ...template,
      ...rule,
      compat,
      label: template.label,
      description: template.description + (note ? " " + note : ""),
      recommended: Boolean(actual && matchesModelTemplate(template, entry) && sameValue(actual.efforts, rule.efforts) && sameValue(actual.compat, rule.compat))
    }]];
  });
  const recommended = entries.find(([, preset]) => preset.recommended && [preset.modelId, ...preset.aliases].some((id) => id.toLowerCase() === identity)) ?? entries.find(([, preset]) => preset.recommended);
  if (!recommended) return entries;
  for (const entry2 of entries) entry2[1].recommended = entry2 === recommended;
  return [recommended, ...entries.filter((entry2) => entry2 !== recommended)];
}
function matchesPreset(profile, model, preset) {
  if (!sameValue(model.reasoningEfforts, preset.efforts)) return false;
  if (preset.efforts === false) return true;
  const compat = { ...profile.compat, ...model.compat };
  return REASONING_COMPAT_KEYS.every((key) => {
    const expected = preset.compat?.[key];
    const actual = compat[key];
    return expected === void 0 ? actual === void 0 || isObject(actual) && !Object.keys(actual).length : sameValue(actual, expected);
  });
}
function identifyModelPreset(profile, entry) {
  const model = asModel(entry);
  if (!isObject(model)) return "";
  return modelPresets(profile, model).find(([, preset]) => preset.recommended && matchesPreset(profile, model, preset))?.[0] ?? "";
}
function identifyPreset(profile, entry) {
  const model = asModel(entry);
  if (!isObject(model)) return "";
  return compatiblePresets(profile.api).find(([, preset]) => matchesPreset(profile, model, preset))?.[0] ?? "";
}
function presetOps(route, profile, index, presetId, preferred = "medium") {
  const preset = modelPresets(profile, profile.models?.[index]).find(([id]) => id === presetId)?.[1] ?? compatiblePresets(profile.api).find(([id]) => id === presetId)?.[1];
  if (!preset) throw new Error("\u6B64\u6A21\u677F\u4E0E\u4F9B\u5E94\u5546\u63A5\u53E3\u534F\u8BAE\u4E0D\u517C\u5BB9\u3002");
  return capabilityOps(route, profile, index, preset, preferred);
}
function automaticPresetOps(route, profile, index, preferred = "medium", catalog = []) {
  const target = asModel(profile.models?.[index]);
  const automatic = automaticModel(catalog, route, profile, { id: target?.id });
  if (!automatic) throw new Error("\u672A\u627E\u5230\u8BE5\u6A21\u578B\u4E0E\u63A5\u53E3\u534F\u8BAE\u7684\u5339\u914D\u89C4\u5219\uFF0C\u8BF7\u624B\u52A8\u9009\u62E9\u80FD\u529B\u6A21\u677F\u3002");
  return capabilityOps(route, profile, index, automatic, preferred);
}
function strengthSelection(profile, entry) {
  const model = asModel(entry);
  const configured = isObject(model) && Object.hasOwn(model, "reasoningEfforts");
  const automatic = configured ? void 0 : automaticModel([], "", profile, model);
  const efforts = configured ? model.reasoningEfforts : automatic?.efforts;
  const available = levelsFromEfforts(efforts);
  return { available, selected: [...available], efforts, automatic };
}
function strengthOps(route, profile, index, selected, preferred = "medium") {
  if (!Array.isArray(profile.models) || !Number.isInteger(index) || index < 0 || index >= profile.models.length) throw new Error("\u6A21\u578B\u5DF2\u53D8\u5316\uFF0C\u8BF7\u5237\u65B0\u540E\u91CD\u8BD5\u3002");
  const target = asModel(profile.models[index]);
  const selection = strengthSelection(profile, target);
  if (!Array.isArray(selected) || !selected.length) throw new Error("\u8BF7\u81F3\u5C11\u52FE\u9009\u4E00\u4E2A\u5F3A\u5EA6\u3002");
  if (new Set(selected).size !== selected.length || selected.some((level) => !selection.available.includes(level))) throw new Error("\u6240\u9009\u5F3A\u5EA6\u4E0D\u53EF\u7528\uFF0C\u8BF7\u5237\u65B0\u6216\u91CD\u65B0\u9009\u62E9\u80FD\u529B\u6A21\u677F\u3002");
  const efforts = selected.every((level) => level === "off") ? false : Object.fromEntries(LEVELS.filter((level) => selected.includes(level)).map((level) => [level, selection.efforts[level]]));
  if (selection.automatic) return capabilityOps(route, profile, index, { ...selection.automatic, efforts }, preferred);
  const next = { ...profile, models: [...profile.models] };
  next.models[index] = { ...target, reasoningEfforts: efforts };
  const ops = [{ op: "set", path: ["providers", route, "models", String(index)], value: next.models[index] }];
  repairDefault(ops, route, profile, next, preferred);
  return ops;
}
function upstreamOps(route, profile, index, advertised, selected, preferred = "medium") {
  if (advertised?.status !== "ready") throw new Error("\u8BF7\u5148\u8BFB\u53D6\u4E0A\u6E38\u516C\u5E03\u7684\u63A8\u7406\u6863\u4F4D\u3002");
  const available = levelsFromEfforts(advertised.efforts);
  if (!Array.isArray(selected) || !selected.length || new Set(selected).size !== selected.length || selected.some((level) => !available.includes(level))) throw new Error("\u8BF7\u9009\u62E9\u4E0A\u6E38\u5B9E\u9645\u516C\u5E03\u7684\u81F3\u5C11\u4E00\u4E2A\u6863\u4F4D\u3002");
  const efforts = selected.every((level) => level === "off") ? false : Object.fromEntries(LEVELS.filter((level) => selected.includes(level)).map((level) => [level, advertised.efforts[level]]));
  return capabilityOps(route, profile, index, { efforts, compat: advertised.compat, api: profile.api }, preferred);
}
function upstreamRemoteContribution() {
  const string = { mode: "strict", typeSymbol: "string", create: () => ({ parse(value) {
    if (typeof value !== "string" || !value || value.length > 512) throw new Error("\u65E0\u6548\u7684\u6A21\u578B\u5730\u5740\u3002");
    return value;
  } }) };
  const integer = { mode: "strict", typeSymbol: "number", create: () => ({ parse(value) {
    if (!Number.isSafeInteger(value) || value < 0) throw new Error("\u65E0\u6548\u7684\u914D\u7F6E\u7248\u672C\u3002");
    return value;
  } }) };
  return { package: "dsh-auto-reasoning", descriptors: [{
    id: "dsh-auto-reasoning#autoReasoningUpstream/read",
    service: "autoReasoningUpstream",
    namespace: "autoReasoningUpstream",
    method: "read",
    invocation: { kind: "direct" },
    parameters: ["ns", "route", "modelId", "revision"].map((name2) => ({ name: name2, wire: name2, source: "json", codec: name2 === "revision" ? integer : string })),
    result: { mode: "strict", typeSymbol: "UpstreamReasoning", create: () => ({ parse(value) {
      if (!isObject(value) || !["ready", "unavailable"].includes(value.status)) throw new Error("\u65E0\u6548\u7684\u4E0A\u6E38\u80FD\u529B\u54CD\u5E94\u3002");
      if (value.status === "ready" && !levelsFromEfforts(value.efforts).length) throw new Error("\u65E0\u6548\u7684\u4E0A\u6E38\u6863\u4F4D\u3002");
      return value;
    } }) }
  }] };
}
function repairDefault(ops, route, profile, next, preferred) {
  const common = commonLevels([], route, next);
  if (!profile.reasoning || !common.includes(profile.reasoning)) {
    const effort = chooseDefault(preferred, common);
    if (effort !== void 0) ops.push({ op: "set", path: ["providers", route, "reasoning"], value: effort });
    else if (profile.reasoning !== void 0) ops.push({ op: "unset", path: ["providers", route, "reasoning"] });
  }
}
function capabilityOps(route, profile, index, preset, preferred) {
  if (!Array.isArray(profile.models) || !Number.isInteger(index) || index < 0 || index >= profile.models.length) throw new Error("\u6A21\u578B\u5DF2\u53D8\u5316\uFF0C\u8BF7\u5237\u65B0\u540E\u91CD\u8BD5\u3002");
  const target = asModel(profile.models[index]);
  if (!isObject(target) || typeof target.id !== "string") throw new Error("\u6A21\u578B\u914D\u7F6E\u65E0\u6548\u3002");
  const ops = [];
  const next = { ...profile, models: [...profile.models] };
  const inherited = Object.fromEntries(REASONING_COMPAT_KEYS.filter((key) => profile.compat?.[key] !== void 0).map((key) => [key, profile.compat[key]]));
  for (const key of Object.keys(inherited)) ops.push({ op: "unset", path: ["providers", route, "compat", key] });
  for (const [position, entry] of profile.models.entries()) {
    const model = asModel(entry);
    if (!isObject(model)) throw new Error("\u6A21\u578B\u914D\u7F6E\u65E0\u6548\u3002");
    if (position !== index && !Object.keys(inherited).length) continue;
    const compat = { ...inherited, ...model.compat };
    if (position === index) {
      for (const key of REASONING_COMPAT_KEYS) delete compat[key];
      Object.assign(compat, structuredClone(preset.compat ?? {}));
    }
    const normalized = { ...model, ...position === index ? { reasoningEfforts: structuredClone(preset.efforts) } : {} };
    if (Object.keys(compat).length) normalized.compat = compat;
    else delete normalized.compat;
    next.models[position] = normalized;
    ops.push({ op: "set", path: ["providers", route, "models", String(position)], value: normalized });
  }
  if (!profile.api && preset.api) {
    next.api = preset.api;
    ops.push({ op: "set", path: ["providers", route, "api"], value: preset.api });
  }
  repairDefault(ops, route, profile, next, preferred);
  return ops;
}
function levelsFromEfforts(efforts) {
  if (efforts === false) return ["off"];
  if (!efforts || typeof efforts !== "object") return [];
  return LEVELS.filter((level) => Object.hasOwn(efforts, level));
}
function catalogEfforts(model) {
  if (!model?.reasoning) return false;
  const efforts = {};
  for (const level of LEVELS) {
    const wire2 = model.thinkingLevelMap?.[level];
    if (wire2 === null || (level === "xhigh" || level === "max") && wire2 === void 0) continue;
    const fallback = level === "minimal" && model.api === "anthropic-messages" && model.compat?.forceAdaptiveThinking ? "low" : level;
    efforts[level] = wire2 ?? (level === "off" ? null : fallback);
  }
  return efforts;
}
function canonicalProvider(id) {
  if (typeof id !== "string") return void 0;
  const bare = modelIdentity(id);
  if (/^(gpt-|o[1-9](?:-|$)|chatgpt-)/.test(bare)) return "openai";
  if (/^deepseek-/.test(bare)) return "deepseek";
  if (/^claude-/.test(bare)) return "anthropic";
  if (/^gemini-/.test(bare)) return "google";
  if (/^qwen/.test(bare)) return "alibaba";
  if (/^glm-/.test(bare)) return "zai";
  if (/^kimi-/.test(bare)) return "moonshot";
  return void 0;
}
function findCatalogModel(catalog, route, profile, entry) {
  const id = typeof entry === "string" ? entry : entry?.id;
  if (typeof id !== "string") return void 0;
  const api = profile.api;
  const bare = modelIdentity(id);
  const preferred = canonicalProvider(id);
  const candidates = catalog.filter((m) => m.id.toLowerCase() === id.toLowerCase() || preferred && m.provider === preferred && m.id.toLowerCase() === bare);
  const compatible = candidates.filter((m) => !api || m.api === api || preferred === "openai" && api === "openai-completions" && m.api === "openai-responses");
  return compatible.find((m) => m.provider === route && m.id === id) ?? compatible.find((m) => m.provider === preferred) ?? (compatible.length === 1 ? compatible[0] : void 0);
}
function automaticModel(catalog, route, profile, entry) {
  const model = asModel(entry);
  if (!isObject(model) || typeof model.id !== "string") return void 0;
  const source = findCatalogModel(catalog, route, profile, model);
  const rule = modelRule(profile, model);
  if (Object.hasOwn(model, "reasoningEfforts")) return { source: "configured", label: model.reasoningEfforts === false ? "\u5DF2\u5173\u95ED\u63A8\u7406\uFF0C\u81EA\u52A8\u914D\u7F6E\u4F1A\u4FDD\u7559" : "\u5DF2\u6709\u80FD\u529B\u914D\u7F6E\uFF0C\u81EA\u52A8\u914D\u7F6E\u4F1A\u4FDD\u7559", api: profile.api ?? source?.api ?? rule?.api, efforts: model.reasoningEfforts };
  if (source) {
    const api = profile.api ?? source.api;
    const fromCatalog = { source: "catalog", label: "\u5185\u7F6E\u6A21\u578B\u76EE\u5F55\uFF1A" + source.id, api, efforts: catalogEfforts(source), compat: reasoningCompat(source, api) };
    const endpoint = endpointKind(profile);
    const wireOverride = ["openrouter", "together", "qwen"].includes(endpoint) || endpoint === "local" && rule?.family === "qwen";
    const knownModelWithoutEfforts = rule && rule.api === api && !rule.inferred && !source.thinkingLevelMap && ["openai", "anthropic", "google"].includes(rule.family);
    const chatWireOverride = api === "openai-completions" && (wireOverride || !source.thinkingLevelMap && !fromCatalog.compat?.thinkingFormat);
    if (source.reasoning && rule && (knownModelWithoutEfforts || chatWireOverride)) return { ...rule, source: "rule", label: "\u6A21\u578B\u89C4\u5219\uFF1A" + rule.label };
    return fromCatalog;
  }
  return rule ? { ...rule, source: "rule", label: (rule.inferred ? "\u7CFB\u5217\u5339\u914D\uFF1A" : "\u6A21\u578B\u89C4\u5219\uFF1A") + rule.label } : void 0;
}
function capabilities(catalog, route, profile, entry) {
  if (isObject(entry) && Object.hasOwn(entry, "reasoningEfforts")) return entry.reasoningEfforts;
  const model = findCatalogModel(catalog, route, profile, entry);
  return model ? catalogEfforts(model) : void 0;
}
function commonLevels(catalog, route, profile) {
  const models = profile.models?.length ? profile.models : catalog.filter((m) => m.provider === route).map((model) => ({ ...model, ...profile.modelOverrides?.[model.id] }));
  if (!models.length) return [];
  return models.reduce((common, entry) => {
    const offered = levelsFromEfforts(capabilities(catalog, route, profile, entry));
    return common.filter((level) => offered.includes(level));
  }, LEVELS);
}
function chooseDefault(preferred, supported) {
  if (preferred === "provider" || !LEVELS.includes(preferred) || !supported.length) return void 0;
  if (supported.includes(preferred)) return preferred;
  if (preferred === "off") return void 0;
  return supported.filter((level) => level !== "off").sort((a, b) => Math.abs(LEVELS.indexOf(a) - LEVELS.indexOf(preferred)) - Math.abs(LEVELS.indexOf(b) - LEVELS.indexOf(preferred)) || LEVELS.indexOf(b) - LEVELS.indexOf(a))[0];
}
function reasoningCompat(source, api) {
  if (source.provider === "openai" && api === "openai-completions") return { thinkingFormat: "openai", supportsReasoningEffort: true };
  const keys = api === "anthropic-messages" ? ["forceAdaptiveThinking"] : api === "openai-completions" ? REASONING_COMPAT_KEYS.filter((key) => key !== "forceAdaptiveThinking") : [];
  return Object.fromEntries(keys.filter((key) => source.compat?.[key] !== void 0).map((key) => [key, source.compat[key]]));
}
function assembleProviders(providers, catalog, preferred = "medium") {
  const changes = [];
  for (const [route, profile] of Object.entries(providers ?? {})) {
    if (!profile || typeof profile !== "object") continue;
    const desired = typeof preferred === "function" ? preferred(route) : preferred;
    let changed = false;
    const next = { ...profile };
    if (Array.isArray(profile.models) && profile.models.length) {
      if (!profile.api) {
        const policies = profile.models.map((entry) => automaticModel(catalog, route, profile, entry));
        const apis = new Set(policies.map((policy) => policy?.api));
        if (apis.size === 1 && ["openai-completions", "openai-responses", "anthropic-messages"].includes(policies[0]?.api)) {
          next.api = policies[0].api;
          changed = true;
        } else if (!catalog.some((model) => model.provider === route)) continue;
      }
      next.models = profile.models.map((entry) => {
        const model = typeof entry === "string" ? { id: entry } : entry;
        if (!model || typeof model !== "object" || Object.hasOwn(model, "reasoningEfforts")) return entry;
        const source = automaticModel(catalog, route, next, model);
        if (!source || source.source === "configured") return entry;
        const compat = Object.fromEntries(Object.entries(source.compat ?? {}).filter(([key]) => profile.compat?.[key] === void 0 && model.compat?.[key] === void 0));
        changed = true;
        return { ...model, reasoningEfforts: structuredClone(source.efforts), ...Object.keys(compat).length ? { compat: { ...compat, ...model.compat } } : {} };
      });
    }
    if (profile.reasoning === void 0 && desired !== "provider") {
      const effort = chooseDefault(desired, commonLevels(catalog, route, next));
      if (effort !== void 0 && effort !== "off") {
        next.reasoning = effort;
        changed = true;
      } else if (effort === "off" && desired === "off") {
        next.reasoning = effort;
        changed = true;
      }
    }
    if (changed) changes.push({ route, profile: next });
  }
  return changes;
}
function automaticOps(route, profile, preferred = "medium", catalog = []) {
  if (!isObject(profile)) return [];
  const [change] = assembleProviders({ [route]: profile }, catalog, preferred);
  if (!change) return [];
  const ops = [];
  for (const key of ["api", "models", "reasoning"]) {
    if (!sameValue(change.profile[key], profile[key]) && change.profile[key] !== void 0) ops.push({ op: "set", path: ["providers", route, key], value: change.profile[key] });
  }
  return ops;
}
function mergeConfig(base, patch) {
  const plain = (value) => value && typeof value === "object" && !Array.isArray(value);
  if (!plain(base) || !plain(patch)) return structuredClone(patch);
  const out = { ...base };
  for (const [key, value] of Object.entries(patch)) {
    if (key === "__proto__" || key === "constructor" || key === "prototype") continue;
    out[key] = plain(out[key]) && plain(value) ? mergeConfig(out[key], value) : structuredClone(value);
  }
  return out;
}

// src/auto-reasoning/upstream.js
var object = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
var wire = (value) => typeof value === "string" && /^[A-Za-z0-9_.:-]{1,128}$/.test(value);
var unavailable = (message) => ({ status: "unavailable", message });
var notPublished = () => unavailable("\u4E0A\u6E38\u672A\u516C\u5E03\u660E\u786E\u7684\u63A8\u7406\u6863\u4F4D\uFF0C\u5F53\u524D\u914D\u7F6E\u5DF2\u4FDD\u7559\uFF1B\u53EF\u7EE7\u7EED\u4F7F\u7528\u6A21\u578B\u6A21\u677F\u6216\u624B\u52A8\u52FE\u9009\u3002");
var UpstreamReadError = class extends Error {
};
var failure = (message) => new UpstreamReadError(message);
function effortMap(value, nullMeansUnsupported = false) {
  if (value === false) return false;
  if (!object(value)) return void 0;
  const entries = [];
  for (const [key, mapped] of Object.entries(value)) {
    if (!LEVELS.includes(key)) return void 0;
    if (mapped === null && nullMeansUnsupported) continue;
    if (mapped !== null && !wire(mapped) || mapped === null && key !== "off") return void 0;
    entries.push([key, mapped]);
  }
  if (!entries.length) return void 0;
  return entries.every(([key]) => key === "off") ? false : Object.fromEntries(entries);
}
function effortEnum(values) {
  if (!Array.isArray(values) || !values.length || values.some((value) => typeof value !== "string" || ![...LEVELS, "none"].includes(value))) return void 0;
  if (values.includes("none") && values.includes("off")) return void 0;
  return effortMap(Object.fromEntries(values.map((value) => [value === "none" ? "off" : value, value === "off" ? null : value])));
}
function advertisedReasoning(entry, api, hostname) {
  if (!object(entry)) return notPublished();
  const adaptive = api === "anthropic-messages" && (entry.compat?.forceAdaptiveThinking === true || entry.capabilities?.thinking?.types?.adaptive?.supported === true);
  const ready = (efforts, field) => ({ status: "ready", efforts, field, ...adaptive ? { compat: { forceAdaptiveThinking: true } } : {} });
  for (const field of ["reasoningEfforts", "reasoning_efforts"]) {
    if (!Object.hasOwn(entry, field)) continue;
    const efforts = Array.isArray(entry[field]) ? effortEnum(entry[field]) : effortMap(entry[field]);
    return efforts === void 0 ? unavailable("\u4E0A\u6E38\u6863\u4F4D\u683C\u5F0F\u65E0\u6CD5\u5B89\u5168\u6620\u5C04\uFF0C\u5F53\u524D\u914D\u7F6E\u5DF2\u4FDD\u7559\u3002") : ready(efforts, field);
  }
  if (Object.hasOwn(entry, "thinkingLevelMap")) {
    const efforts = effortMap(entry.thinkingLevelMap, true);
    return efforts === void 0 ? notPublished() : ready(efforts, "thinkingLevelMap");
  }
  if (hostname === "api.deepseek.com" && api !== "anthropic-messages" && entry.effort?.supported_levels !== void 0) {
    const efforts = effortEnum(entry.effort.supported_levels);
    if (!efforts) return unavailable("\u4E0A\u6E38\u5305\u542B\u5F53\u524D DSH \u65E0\u6CD5\u8BC6\u522B\u7684\u6863\u4F4D\uFF0C\u5F53\u524D\u914D\u7F6E\u5DF2\u4FDD\u7559\u3002");
    if (["deepseek-flash", "deepseek-v4-pro"].includes(entry.id)) efforts.off = api === "openai-responses" ? "none" : null;
    return ready(efforts, "effort.supported_levels");
  }
  const candidates = [
    ["supported_reasoning_efforts", entry.supported_reasoning_efforts],
    ["reasoning_effort.enum", entry.reasoning_effort?.enum],
    ["reasoning.effort.enum", entry.reasoning?.effort?.enum],
    ["capabilities.reasoning_effort.enum", entry.capabilities?.reasoning_effort?.enum],
    ["capabilities.reasoning.effort.enum", entry.capabilities?.reasoning?.effort?.enum]
  ];
  for (const [field, values] of candidates) {
    if (values === void 0) continue;
    const efforts = effortEnum(values);
    return efforts === void 0 ? unavailable("\u4E0A\u6E38\u5305\u542B\u5F53\u524D DSH \u65E0\u6CD5\u8BC6\u522B\u7684\u6863\u4F4D\uFF0C\u5F53\u524D\u914D\u7F6E\u5DF2\u4FDD\u7559\u3002") : ready(efforts, field);
  }
  const caps = entry.capabilities;
  if (api === "anthropic-messages" && object(caps)) {
    if (caps.thinking?.supported === false) return { status: "ready", efforts: false, field: "capabilities.thinking.supported" };
    if (caps.effort?.supported === true && caps.thinking?.types?.adaptive?.supported === true) {
      const efforts = Object.fromEntries(LEVELS.filter((level) => level !== "off" && caps.effort[level]?.supported === true).map((level) => [level, level]));
      if (!Object.keys(efforts).length) return notPublished();
      if (caps.thinking.types.disabled?.supported === true) efforts.off = null;
      return { status: "ready", efforts, compat: { forceAdaptiveThinking: true }, field: "capabilities.effort / thinking" };
    }
  }
  if (entry.reasoning === false || caps?.reasoning?.supported === false) return { status: "ready", efforts: false, field: "reasoning.supported" };
  return notPublished();
}
function listingRows(body) {
  if (Array.isArray(body?.data)) return body.data;
  if (object(body?.models)) return Object.entries(body.models).filter(([, value]) => object(value)).map(([id, value]) => ({ ...value, id }));
  throw failure("\u4E0A\u6E38\u672A\u8FD4\u56DE\u53EF\u8BFB\u53D6\u7684\u6A21\u578B\u5217\u8868\uFF0C\u5F53\u524D\u914D\u7F6E\u5DF2\u4FDD\u7559\u3002");
}
function upstreamListingURL(baseURL, api) {
  if (typeof baseURL !== "string") throw failure("\u8BF7\u5148\u5728\u6A21\u578B\u8BBE\u7F6E\u4E2D\u914D\u7F6E\u63A5\u53E3\u5730\u5740\u3002");
  let url;
  try {
    url = new URL(baseURL);
  } catch {
    throw failure("\u63A5\u53E3\u5730\u5740\u65E0\u6548\uFF0C\u8BF7\u68C0\u67E5\u6A21\u578B\u8BBE\u7F6E\u3002");
  }
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.search || url.hash) throw failure("\u63A5\u53E3\u5730\u5740\u9700\u8981\u4E3A\u4E0D\u542B\u51ED\u636E\u3001\u67E5\u8BE2\u53C2\u6570\u548C\u7247\u6BB5\u7684 HTTP(S) \u57FA\u7840\u5730\u5740\u3002");
  if (!["openai-completions", "openai-responses", "anthropic-messages"].includes(api)) throw failure("\u5F53\u524D\u63A5\u53E3\u534F\u8BAE\u6682\u4E0D\u652F\u6301\u8BFB\u53D6\u4E0A\u6E38\u63A8\u7406\u6863\u4F4D\uFF0C\u8BF7\u4F7F\u7528\u6A21\u578B\u6A21\u677F\u3002");
  let path = url.pathname.replace(/\/+$/, "");
  if (api === "anthropic-messages" && !path.endsWith("/v1")) path += "/v1";
  url.pathname = path + "/models";
  if (api === "anthropic-messages") url.searchParams.set("limit", "1000");
  return url;
}
async function boundedJSON(response, maxBytes) {
  if (Number(response.headers.get("content-length")) > maxBytes) {
    await response.body?.cancel();
    throw failure("\u4E0A\u6E38\u6A21\u578B\u5217\u8868\u8FC7\u5927\uFF0C\u5DF2\u505C\u6B62\u8BFB\u53D6\uFF1B\u5F53\u524D\u914D\u7F6E\u5DF2\u4FDD\u7559\u3002");
  }
  const reader = response.body?.getReader();
  if (!reader) throw failure("\u4E0A\u6E38\u8FD4\u56DE\u4E86\u7A7A\u7684\u6A21\u578B\u5217\u8868\u3002");
  const chunks = [];
  let size = 0;
  try {
    for (; ; ) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) throw failure("\u4E0A\u6E38\u6A21\u578B\u5217\u8868\u8FC7\u5927\uFF0C\u5DF2\u505C\u6B62\u8BFB\u53D6\uFF1B\u5F53\u524D\u914D\u7F6E\u5DF2\u4FDD\u7559\u3002");
      chunks.push(value);
    }
  } finally {
    await reader.cancel().catch(() => {
    });
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.length;
  }
  try {
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw failure("\u4E0A\u6E38\u672A\u8FD4\u56DE\u6709\u6548 JSON\uFF0C\u5F53\u524D\u914D\u7F6E\u5DF2\u4FDD\u7559\u3002");
  }
}
function wirePolicy(profile, model, advertised) {
  if (advertised.status !== "ready" || advertised.efforts === false) return advertised;
  if (profile.api === "anthropic-messages") {
    if (advertised.compat?.forceAdaptiveThinking !== true) return unavailable("\u4E0A\u6E38\u672A\u660E\u786E\u516C\u5E03\u81EA\u9002\u5E94\u601D\u8003\u80FD\u529B\uFF0C\u5F53\u524D\u914D\u7F6E\u5DF2\u4FDD\u7559\uFF1B\u8BF7\u4F7F\u7528\u4E0E\u63A5\u53E3\u4E00\u81F4\u7684\u6A21\u578B\u6A21\u677F\u3002");
    return advertised;
  }
  if (profile.api !== "openai-completions") return advertised;
  const rule = modelRule(profile, { id: model.id });
  const endpoint = endpointKind(profile);
  const fallbackFormat = ["openrouter", "together", "deepseek", "zai"].includes(endpoint) ? endpoint : "openai";
  const format = model.compat?.thinkingFormat ?? profile.compat?.thinkingFormat ?? rule?.compat?.thinkingFormat ?? fallbackFormat;
  if (["together", "chat-template", "qwen-chat-template"].includes(format)) return unavailable("\u5F53\u524D\u63A8\u7406\u534F\u8BAE\u4F7F\u7528\u601D\u8003\u5F00\u5173\u6216\u9884\u7B97\uFF0C\u65E0\u6CD5\u76F4\u63A5\u91C7\u7528\u4E0A\u6E38\u5F3A\u5EA6\u679A\u4E3E\uFF1B\u5F53\u524D\u914D\u7F6E\u5DF2\u4FDD\u7559\u3002");
  return { ...advertised, compat: {
    thinkingFormat: format,
    supportsReasoningEffort: !["openrouter"].includes(format),
    supportsThinkingTokenBudget: false,
    requiresReasoningContentOnAssistantMessages: ["deepseek", "zai"].includes(format),
    chatTemplateKwargs: {},
    chatTemplateArgs: {}
  } };
}
async function readUpstreamModel({ profile, model, resolveKey, signal, fetcher = fetch, timeoutMs = 12e3, maxBytes = 4 * 1024 * 1024 }) {
  const api = profile.api;
  const url = upstreamListingURL(profile.baseURL, api);
  const controller = AbortSignal.any([AbortSignal.timeout(timeoutMs), ...signal ? [signal] : []]);
  const headers = new Headers(profile.headers ?? {});
  headers.set("accept", "application/json");
  const key = await resolveKey();
  if (key !== void 0 && (typeof key !== "string" || !key.trim() || /[\r\n]/.test(key))) throw failure("\u63A5\u5165\u670D\u52A1\u7684\u51ED\u636E\u65E0\u6548\uFF0C\u8BF7\u5728\u6A21\u578B\u8BBE\u7F6E\u4E2D\u66F4\u65B0\u3002");
  if (api === "anthropic-messages") {
    if (!headers.has("anthropic-version")) headers.set("anthropic-version", "2026-10-21");
    if (key !== void 0) headers.set("x-api-key", key.trim());
  } else if (key !== void 0) headers.set("authorization", "Bearer " + key.trim());
  let found;
  const seen = /* @__PURE__ */ new Set();
  for (let page = 0; page < 5; page++) {
    let response;
    try {
      response = await fetcher(url.href, { method: "GET", headers, redirect: "error", signal: controller });
    } catch {
      throw failure(controller.aborted ? "\u8BFB\u53D6\u4E0A\u6E38\u6863\u4F4D\u5DF2\u53D6\u6D88\u6216\u8D85\u65F6\uFF0C\u5F53\u524D\u914D\u7F6E\u5DF2\u4FDD\u7559\u3002" : "\u65E0\u6CD5\u8FDE\u63A5\u4E0A\u6E38\u6A21\u578B\u63A5\u53E3\uFF0C\u8BF7\u68C0\u67E5\u5730\u5740\u548C\u8FDE\u63A5\uFF1B\u5F53\u524D\u914D\u7F6E\u5DF2\u4FDD\u7559\u3002");
    }
    if (!response.ok) {
      await response.body?.cancel();
      throw failure([401, 403].includes(response.status) ? "\u4E0A\u6E38\u9274\u6743\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u63A5\u5165\u670D\u52A1\u7684\u51ED\u636E\uFF1B\u5F53\u524D\u914D\u7F6E\u5DF2\u4FDD\u7559\u3002" : "\u4E0A\u6E38\u6A21\u578B\u63A5\u53E3\u8BF7\u6C42\u5931\u8D25\uFF08HTTP " + response.status + "\uFF09\uFF0C\u5F53\u524D\u914D\u7F6E\u5DF2\u4FDD\u7559\u3002");
    }
    let body;
    try {
      body = await boundedJSON(response, maxBytes);
    } catch (error) {
      if (controller.aborted) throw failure("\u8BFB\u53D6\u4E0A\u6E38\u6863\u4F4D\u5DF2\u53D6\u6D88\u6216\u8D85\u65F6\uFF0C\u5F53\u524D\u914D\u7F6E\u5DF2\u4FDD\u7559\u3002");
      throw error;
    }
    const matches = listingRows(body).filter((entry) => object(entry) && entry.id === model.id);
    if (matches.length > 1) return unavailable("\u4E0A\u6E38\u8FD4\u56DE\u4E86\u91CD\u590D\u6A21\u578B\uFF0C\u65E0\u6CD5\u786E\u5B9A\u6863\u4F4D\uFF1B\u5F53\u524D\u914D\u7F6E\u5DF2\u4FDD\u7559\u3002");
    if (matches.length) {
      found = matches[0];
      break;
    }
    if (body.has_more !== true) break;
    const cursor = body.last_id;
    if (typeof cursor !== "string" || !cursor || cursor.length > 512 || seen.has(cursor)) break;
    seen.add(cursor);
    url.searchParams.set("after_id", cursor);
  }
  if (!found) return unavailable("\u4E0A\u6E38\u6A21\u578B\u5217\u8868\u4E2D\u672A\u627E\u5230\u5F53\u524D\u6A21\u578B\uFF0C\u6216\u5217\u8868\u672A\u80FD\u5B8C\u6574\u8BFB\u53D6\uFF1B\u5F53\u524D\u914D\u7F6E\u5DF2\u4FDD\u7559\u3002");
  return { ...wirePolicy(profile, model, advertisedReasoning(found, api, url.hostname)), fetchedAt: (/* @__PURE__ */ new Date()).toISOString() };
}
async function mountUpstreamService(ctx, catalog) {
  const { TypertRemoteService, Remote } = await import("@deepseek-ai/dsh-typert-protocol");
  const piAi = await import("@deepseek-ai/dsh-llm-pi-ai");
  const credentialsModule = await import("@deepseek-ai/dsh-credentials").catch(() => void 0);
  const recordKeyFor = typeof piAi.recordKeyFor === "function" ? piAi.recordKeyFor : typeof credentialsModule?.credentialKey === "function" ? (providerId) => credentialsModule.credentialKey("llm-pi-ai", providerId) : void 0;
  const { launchEnvironmentOf } = await import("@deepseek-ai/dsh-launch-environment");
  const initializers = [];
  class UpstreamService extends TypertRemoteService {
    constructor(context) {
      super(context, "autoReasoningUpstream");
      for (const initialize of initializers) initialize.call(this);
    }
    async read(ns, route, modelId, revision) {
      try {
        const entry = [...this.ctx.configEditor.entries()].find((entry2) => entry2.options?.id === ns && (entry2.options?.name === "@deepseek-ai/dsh-llm-pi-ai" || entry2.fiber?.runtime?.name === "llm-pi-ai"));
        const descriptor = this.ctx.settings.describe({ redactSecrets: true }).find((row) => row.ns === ns);
        if (!entry || descriptor?.revision !== revision) throw failure("\u6A21\u578B\u914D\u7F6E\u5DF2\u53D8\u5316\uFF0C\u8BF7\u5237\u65B0\u540E\u91CD\u65B0\u8BFB\u53D6\u4E0A\u6E38\u6863\u4F4D\u3002");
        const stored = (entry.fiber.effectiveConfig ?? entry.fiber.config).providers.get()?.[route];
        const model = stored?.models?.map((value) => typeof value === "string" ? { id: value } : value).find((value) => value?.id === modelId);
        if (!stored || !model) throw failure("\u6A21\u578B\u5DF2\u53D8\u5316\uFF0C\u8BF7\u5237\u65B0\u540E\u91CD\u65B0\u8BFB\u53D6\u4E0A\u6E38\u6863\u4F4D\u3002");
        const directory = this.ctx.get("llm")?.listConfigurableProviders?.().find((value) => value.settingsNs === ns && value.provider === route);
        const builtin = catalog.find((value) => value.provider === route && value.id === modelId);
        const profile = { ...structuredClone(stored), api: stored.api ?? builtin?.api, baseURL: stored.baseURL ?? builtin?.baseUrl ?? directory?.defaultBaseURL };
        const resolveKey = async () => {
          const credentials = this.ctx.get("credentials");
          const resolveRef = async (name2) => {
            if (!credentials) return launchEnvironmentOf(this.ctx).get(name2)?.value;
            const ref = typeof credentialsModule?.isCredentialRefName === "function" ? credentialsModule.isCredentialRefName(name2) ? credentialsModule.credentialRef(name2) : void 0 : name2;
            if (ref === void 0) return void 0;
            return (await credentials.resolve(ref))?.value;
          };
          if (profile.apiKeyEnv) {
            const value = await resolveRef(profile.apiKeyEnv);
            if (!value) throw failure("\u63A5\u5165\u670D\u52A1\u6307\u5B9A\u7684\u51ED\u636E\u672A\u627E\u5230\uFF0C\u8BF7\u68C0\u67E5\u6A21\u578B\u8BBE\u7F6E\u3002");
            return value;
          }
          let record;
          let recordKey;
          try {
            recordKey = recordKeyFor?.(route);
          } catch {
          }
          if (recordKey) record = await credentials?.readRecord?.(recordKey);
          if (record?.kind === "api-key" && record.key) return record.key;
          if (record?.kind === "grant") throw failure("\u6B64\u8FDE\u63A5\u4F7F\u7528 OAuth \u767B\u5F55\uFF0C\u6682\u4E0D\u652F\u6301\u8BFB\u53D6\u5176\u4E0A\u6E38\u6863\u4F4D\uFF1B\u8BF7\u4F7F\u7528\u6A21\u578B\u6A21\u677F\u3002");
          for (const name2 of directory?.nativeAuth?.env ?? []) {
            if (!/API_KEY$|^HF_TOKEN$/.test(name2)) continue;
            const value = record?.env?.[name2] ?? await resolveRef(name2);
            if (value) return value;
          }
          return void 0;
        };
        const result = await readUpstreamModel({ profile, model, resolveKey, signal: this.ctx.invocation?.signal });
        const after = this.ctx.settings.describe({ redactSecrets: true }).find((row) => row.ns === ns);
        if (after?.revision !== revision) throw failure("\u6A21\u578B\u914D\u7F6E\u5DF2\u53D8\u5316\uFF0C\u8BF7\u5237\u65B0\u540E\u91CD\u65B0\u8BFB\u53D6\u4E0A\u6E38\u6863\u4F4D\u3002");
        return result;
      } catch (error) {
        if (error instanceof UpstreamReadError) return unavailable(error.message);
        return unavailable("\u8BFB\u53D6\u4E0A\u6E38\u6863\u4F4D\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u6A21\u578B\u8FDE\u63A5\uFF1B\u5F53\u524D\u914D\u7F6E\u5DF2\u4FDD\u7559\u3002");
      }
    }
  }
  Remote(UpstreamService.prototype.read, { kind: "method", name: "read", static: false, private: false, addInitializer: (fn) => initializers.push(fn) });
  ctx.plugin(UpstreamService);
  ctx.inject(["typert"], (scoped) => scoped.typert.remotes.register(upstreamRemoteContribution()));
}

// src/auto-reasoning/host.js
var name = "auto-reasoning";
var inject = ["configEditor", "settings"];
var Config = z.object({
  enabled: z.boolean().default(true).description("\u6309\u5DF2\u63A5\u5165\u6A21\u578B\u3001\u5185\u7F6E\u76EE\u5F55\u548C\u63A5\u53E3\u534F\u8BAE\u81EA\u52A8\u8865\u9F50\u63A8\u7406\u80FD\u529B").volatile(),
  defaultEffort: z.union(["provider", ...LEVELS]).default("medium").description("\u65B0\u63A5\u5165\u4F9B\u5E94\u5546\u7684\u9ED8\u8BA4\u63A8\u7406\u5F3A\u5EA6").volatile(),
  followProvider: z.array(z.string()).default([]).description("\u660E\u786E\u9009\u62E9\u8DDF\u968F\u670D\u52A1\u5546\u9ED8\u8BA4\u7684\u4F9B\u5E94\u5546").volatile()
});
async function readInstalledCatalog() {
  const local = createRequire(import.meta.url);
  const adapterUrl = pathToFileURL(local.resolve("@deepseek-ai/dsh-llm-pi-ai"));
  const manifestPath = findPackageJSON("@earendil-works/pi-ai", adapterUrl);
  if (!manifestPath) throw new Error("Missing adapter catalog");
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  const target = manifest.exports?.["./providers/all"]?.import ?? manifest.exports?.["./providers/*"]?.import?.replace("*", "all");
  if (typeof target !== "string") throw new Error("Unsupported catalog export");
  const { getBuiltinProviders, getBuiltinModels } = await import(new URL(target, pathToFileURL(manifestPath)).href);
  return getBuiltinProviders().flatMap((provider) => getBuiltinModels(provider));
}
function adapterEntries(editor) {
  return [...editor.entries()].filter((entry) => entry.options?.name === "@deepseek-ai/dsh-llm-pi-ai" || entry.fiber?.runtime?.name === "llm-pi-ai");
}
function makeReconciler({ editor, catalog, enabled, preferred, onError }) {
  let stopped = false;
  let requested = false;
  let active;
  async function run() {
    do {
      requested = false;
      if (stopped || !enabled()) return;
      for (const entry of adapterEntries(editor)) {
        if (stopped) return;
        const desired = (route) => preferred(entry.options.id, route);
        const current = (entry.fiber?.effectiveConfig ?? entry.fiber?.config)?.providers;
        if (!current?.get || !assembleProviders(current.get(), catalog, desired).length) continue;
        await editor.edit(entry, (raw = {}, inherited = {}) => {
          if (stopped || !enabled()) return raw;
          const effective = mergeConfig(inherited, raw);
          const changes = assembleProviders(effective.providers ?? {}, catalog, desired);
          if (!changes.length) return raw;
          const providers = { ...raw.providers };
          for (const change of changes) {
            const before = effective.providers[change.route];
            const patch = { ...providers[change.route] };
            if (change.profile.api !== before.api) patch.api = change.profile.api;
            if (change.profile.models !== before.models) patch.models = change.profile.models;
            if (change.profile.reasoning !== before.reasoning) patch.reasoning = change.profile.reasoning;
            providers[change.route] = patch;
          }
          return { ...raw, providers };
        });
      }
    } while (requested && !stopped);
  }
  return {
    schedule() {
      if (stopped) return Promise.resolve();
      requested = true;
      if (!active) active = Promise.resolve().then(run).catch((error) => {
        requested = false;
        onError(error);
      }).finally(() => {
        active = void 0;
        if (requested && !stopped) this.schedule();
      });
      return active;
    },
    async dispose() {
      stopped = true;
      await active;
    }
  };
}
async function apply(ctx, config) {
  ctx.effect(() => ctx.settings.configure({ auto: false }, ctx.fiber));
  let catalog;
  try {
    catalog = await readInstalledCatalog();
  } catch {
    catalog = [];
    ctx.logger.warn("\u81EA\u52A8\u63A8\u7406\uFF1A\u672A\u627E\u5230\u517C\u5BB9\u7684\u672C\u673A\u6A21\u578B\u76EE\u5F55\uFF0C\u6539\u7528\u672C\u5730\u6A21\u578B\u89C4\u5219\uFF1B\u4ECD\u53EF\u624B\u52A8\u9009\u62E9\u80FD\u529B\u6A21\u677F\u3002");
  }
  try {
    await mountUpstreamService(ctx, catalog);
  } catch {
    ctx.logger.warn("\u81EA\u52A8\u63A8\u7406\uFF1A\u5F53\u524D Host \u672A\u63D0\u4F9B\u4E0A\u6E38\u6863\u4F4D\u8BFB\u53D6\u63A5\u53E3\uFF1B\u672C\u5730\u6A21\u578B\u6A21\u677F\u4ECD\u53EF\u4F7F\u7528\u3002");
  }
  const worker = makeReconciler({
    editor: ctx.configEditor,
    catalog,
    enabled: () => config.enabled.get(),
    preferred: (ns, route) => config.followProvider.get().includes(JSON.stringify([ns, route])) ? "provider" : config.defaultEffort.get(),
    onError: () => ctx.logger.warn("\u81EA\u52A8\u63A8\u7406\uFF1A\u914D\u7F6E\u672A\u80FD\u4FDD\u5B58\uFF1B\u8BF7\u5728\u8BBE\u7F6E\u9875\u9762\u68C0\u67E5\u4F9B\u5E94\u5546\u914D\u7F6E\u540E\u91CD\u8BD5\u3002")
  });
  ctx.effect(() => () => worker.dispose());
  const schedule = () => {
    const executing = ctx.get?.("hmr")?.executing;
    return executing?.exit ? executing.exit(() => worker.schedule()) : worker.schedule();
  };
  ctx.on("loader/volatile-update", () => {
    void schedule();
  }, { global: true });
  for (const event of ["app-boot/config-reload", "settings/document-updated", "credentials/reference-updated", "credentials/record-updated", "llm/adapters-updated", "internal/runtime"]) ctx.on(event, () => {
    void schedule();
  });
  void schedule();
}

// src/auto-reasoning/index.ts
var auto_reasoning_default = {
  name,
  inject,
  Config,
  apply
};
export {
  Config,
  LABELS,
  LEVELS,
  MODEL_TEMPLATES,
  PRESETS,
  REASONING_COMPAT_KEYS,
  adapterEntries,
  advertisedReasoning,
  apply,
  assembleProviders,
  automaticModel,
  automaticOps,
  automaticPresetOps,
  canonicalProvider,
  capabilities,
  catalogEfforts,
  chooseDefault,
  commonLevels,
  compatiblePresets,
  auto_reasoning_default as default,
  endpointKind,
  findCatalogModel,
  identifyModelPreset,
  identifyPreset,
  inject,
  levelsFromEfforts,
  makeReconciler,
  matchesModelTemplate,
  mergeConfig,
  modelIdentity,
  modelPresets,
  modelRule,
  mountUpstreamService,
  name,
  presetOps,
  readInstalledCatalog,
  readUpstreamModel,
  reasoningCompat,
  strengthOps,
  strengthSelection,
  upstreamListingURL,
  upstreamOps,
  upstreamRemoteContribution
};
//# sourceMappingURL=index.js.map