// L022-some: `some x, y`: declared locals and their scope.

import { defineNode, defineSyntax } from '../core/registry.js';
import { Var } from '../core/value.js';

// Parse `some x, y` literal
function parseSome(p, token) {
  const vars = [];
  
  // Read variable names
  while (true) {
    const next = p.peek();
    if (next.type !== 'ident') {
      break;
    }
    
    const name = p.next().value;
    vars.push({
      kind: 'Var',
      text: name,
      name
    });
    
    if (!p.accept(',')) {
      break;
    }
  }
  
  // Check for `in` - if present, hand over to some-in (L024)
  if (p.at('in')) {
    // This will be handled by L024-some-in, but we need to create the node
    // For now, just create a Some node with the vars
    // The some-in syntax will handle the rest
  }
  
  return {
    kind: 'Some',
    text: token.text,
    vars,
    negated: false,
    with: []
  };
}

// Evaluate Some node: declares variables (no binding)
function evaluateSome(node, env) {
  // `some` just declares variables, it doesn't bind them
  // Return the env unchanged
  return [env];
}

defineSyntax('literal', 'some', parseSome);
defineNode('Some', evaluateSome);