// L021-not: Negation: `not expr`, undefined as true.

import { defineNode, defineSyntax } from '../core/registry.js';
import { evalBody } from '../core/eval.js';

// Parse `not expr` literal
function parseNot(p, token) {
  const literal = {
    kind: 'Expr',
    text: token.text,
    negated: true,
    with: [],
    term: p.parseTerm()
  };
  
  // Parse optional `with` modifiers
  while (p.accept('with')) {
    const target = p.parseRef();
    p.expect('as');
    const value = p.parseTerm();
    literal.with.push({ target, value });
  }
  
  return literal;
}

// Evaluate Not node: returns envs when body is undefined
function evaluateNot(node, env) {
  // Evaluate the body
  const bodyEnvs = evalBody(node.body, env);
  
  // Collect all envs where the body holds
  const holdingEnvs = [];
  for (const [value, newEnv] of bodyEnvs) {
    if (value !== false && value !== undefined) {
      holdingEnvs.push(newEnv);
    }
  }
  
  // If any env holds, negation fails (no results)
  if (holdingEnvs.length > 0) {
    return [];
  }
  
  // Otherwise, negation succeeds with the original env
  return [env];
}

defineSyntax('literal', 'not', parseNot);
defineNode('Not', evaluateNot);