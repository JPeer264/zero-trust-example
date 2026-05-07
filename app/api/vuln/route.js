/**
 * INTENTIONALLY VULNERABLE API ENDPOINT
 * FOR SECURITY RESEARCH / ZERO-TRUST DEMONSTRATION ONLY
 *
 * This simulates CVE-2025-55182 behavior for demonstration purposes.
 * It shows how distroless images limit post-exploitation capabilities.
 */

import { execSync } from 'child_process';
import * as fs from 'fs';
import * as os from 'os';

export async function POST(request) {
  const body = await request.json();
  const results = {};

  // Simulate shell-based RCE (like execSync in the real CVE)
  if (body.shell) {
    try {
      results.shell = execSync(body.shell, { encoding: 'utf8', timeout: 5000 });
    } catch (e) {
      results.shell = `ERROR: ${e.message}`;
    }
  }

  // Simulate direct Node.js code execution (works even without shell)
  if (body.node) {
    try {
      // Create a function with access to Node.js modules
      // This demonstrates that even without a shell, attackers can:
      // - Read files via fs module
      // - Make HTTP requests
      // - Access environment variables
      const fn = new Function('fs', 'os', 'process', body.node);
      const result = fn(fs, os, process);
      results.node = String(result);
    } catch (e) {
      results.node = `ERROR: ${e.message}`;
    }
  }

  // Simulate lateral movement - attacker tries to reach database directly
  // Cilium network policies should block this (frontend → database not allowed)
  if (body.pivot) {
    try {
      const response = await fetch(`http://database:3443${body.pivot}`, {
        signal: AbortSignal.timeout(5000)
      });
      results.pivot = await response.json();
    } catch (e) {
      results.pivot = `BLOCKED: ${e.message}`;
    }
  }

  // Pivot via BFF service (demonstrates naive vs secure BFF)
  if (body.bff) {
    try {
      const bffUrl = process.env.BFF_SERVICE_URL || 'http://backend:4000';
      const headers = {
        'Content-Type': 'application/json',
      };

      // Set BFF mode (naive or secure)
      if (body.bff_mode) {
        headers['X-BFF-Mode'] = body.bff_mode;
      }

      // Set session if provided
      if (body.session_id) {
        headers['X-Session-Id'] = body.session_id;
      }

      const response = await fetch(`${bffUrl}${body.bff}`, { headers });
      results.bff = await response.json();
      results.bff_status = response.status;
    } catch (e) {
      results.bff = `ERROR: ${e.message}`;
    }
  }

  return Response.json({
    container: process.env.HOSTNAME || 'unknown',
    results
  });
}
