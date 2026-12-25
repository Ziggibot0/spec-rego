// L095-annotations: METADATA comment blocks: their YAML, scopes and placement, the annotation errors.

import { regoError, CODES } from '../core/errors.js';
import { defineStage } from '../core/registry.js';

// Parse METADATA annotation blocks
export function parseAnnotations(program) {
  for (const module of program.modules) {
    const comments = module.comments || [];
    
    // Find METADATA blocks
    let i = 0;
    while (i < comments.length) {
      const comment = comments[i];
      
      // Look for "METADATA" comment
      if (comment.text.trim().startsWith('# METADATA')) {
        // Collect the annotation block
        const block = [];
        i++;
        
        while (i < comments.length && comments[i].text.trim().startsWith('#')) {
          block.push(comments[i].text.trim().substring(1).trim());
          i++;
        }
        
        // Parse the YAML block (basic implementation)
        const annotation = parseYamlBlock(block);
        
        // Attach to the next rule or package
        if (annotation) {
          // Find the next rule after this comment
          const nextRule = findNextRule(module.rules, comment.line);
          if (nextRule) {
            nextRule.annotation = annotation;
          }
        }
      } else {
        i++;
      }
    }
  }
}

// Parse a YAML block into an object (basic implementation)
function parseYamlBlock(lines) {
  const obj = {};
  
  for (const line of lines) {
    if (!line || line.trim() === '') continue;
    
    const match = line.match(/^(\w+):\s*(.+)$/);
    if (match) {
      const [, key, value] = match;
      obj[key] = value.trim().replace(/^["']|["']$/g, '');
    }
  }
  
  return Object.keys(obj).length > 0 ? obj : null;
}

// Find the next rule after a given line
function findNextRule(rules, afterLine) {
  for (const rule of rules) {
    // Assume rule has location info or we can check by order
    // This is a basic implementation
    if (rule.line && rule.line > afterLine) {
      return rule;
    }
  }
  
  // Fallback: return the first rule
  return rules[0];
}

// Register the annotations stage
defineStage('annotations', parseAnnotations);