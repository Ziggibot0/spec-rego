// L033-recursion: Recursion: rules and functions that depend on themselves, rego_recursion_error.

import { regoError, CODES } from '../core/errors.js';
import { defineStage } from '../core/registry.js';

// Check for recursive rules and functions
export function checkRecursion(program) {
  const errors = [];
  
  // Build dependency graph
  const deps = new Map();
  
  for (const module of program.modules) {
    for (const rule of module.rules) {
      const ruleKey = `${module.index}:${rule.ref.head.name}`;
      const ruleDeps = new Set();
      
      // Analyze rule body for dependencies
      for (const literal of rule.body) {
        const deps_in_literal = extractDeps(literal);
        for (const dep of deps_in_literal) {
          ruleDeps.add(dep);
        }
      }
      
      deps.set(ruleKey, ruleDeps);
    }
  }
  
  // Check for cycles
  const visited = new Set();
  const inStack = new Set();
  
  function dfs(node, path) {
    if (inStack.has(node)) {
      // Found a cycle
      const cycleStart = path.indexOf(node);
      const cycle = path.slice(cycleStart).concat([node]);
      errors.push(regoError(
        CODES.rego_recursion_error,
        `rule ${cycle[0].replace(/^\d+:/, '')} is recursive`
      ));
      return;
    }
    
    if (visited.has(node)) {
      return;
    }
    
    visited.add(node);
    inStack.add(node);
    path.push(node);
    
    const nodeDeps = deps.get(node) || new Set();
    for (const dep of nodeDeps) {
      if (deps.has(dep)) {
        dfs(dep, path);
      }
    }
    
    path.pop();
    inStack.delete(node);
  }
  
  for (const node of deps.keys()) {
    if (!visited.has(node)) {
      dfs(node, []);
    }
  }
  
  if (errors.length > 0) {
    throw errors[0];
  }
}

// Extract dependencies from a literal
function extractDeps(literal) {
  const deps = new Set();
  
  // Simple extraction: look for refs to data.<rule>
  // This is a basic implementation
  if (literal.term && literal.term.kind === 'Ref') {
    const ref = literal.term;
    if (ref.head && ref.head.name === 'data') {
      // Extract the rule name from the path
      for (const segment of ref.path) {
        if (segment.kind === 'Scalar' && typeof segment.value === 'string') {
          deps.add(segment.value);
        }
      }
    }
  }
  
  return deps;
}

// Register the recursion stage
defineStage('recursion', checkRecursion);