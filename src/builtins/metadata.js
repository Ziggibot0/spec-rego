// L096-metadata: rego.metadata.rule, rego.metadata.chain.

import { defineBuiltin } from '../core/registry.js';

// rego.metadata.rule(ruleRef): returns the annotation object of a rule
function metadataRule(args, bctx) {
  const ruleRef = args[0];
  
  // Look up the rule in the program tree
  const ruleSet = lookupRule(ruleRef, bctx.ctx);
  if (!ruleSet || !ruleSet.rules || ruleSet.rules.length === 0) {
    return undefined;
  }
  
  // Return the first rule's annotation
  const rule = ruleSet.rules[0];
  return rule.annotation || undefined;
}

// rego.metadata.chain(ruleRef): returns the chain of annotations
function metadataChain(args, bctx) {
  const ruleRef = args[0];
  
  // Look up the rule in the program tree
  const ruleSet = lookupRule(ruleRef, bctx.ctx);
  if (!ruleSet || !ruleSet.rules || ruleSet.rules.length === 0) {
    return undefined;
  }
  
  // Return the chain of annotations
  const rule = ruleSet.rules[0];
  return rule.annotation ? { annotation: rule.annotation } : undefined;
}

// Look up a rule by reference
function lookupRule(ref, ctx) {
  // Basic implementation: traverse the tree
  let node = ctx.program.tree;
  
  for (const segment of ref.path) {
    if (segment.kind === 'Scalar') {
      const key = segment.value;
      if (node.children && node.children.has(key)) {
        node = node.children.get(key);
      } else {
        return null;
      }
    }
  }
  
  return node.rules;
}

defineBuiltin('rego.metadata.rule', { fn: metadataRule });
defineBuiltin('rego.metadata.chain', { fn: metadataChain });