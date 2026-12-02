import { describe, expect, test, beforeAll, afterAll } from "bun:test";
import { mkdirSync, writeFileSync, rmSync } from "fs";
import { join } from "path";
import { tmpdir } from "os";
import { runCli, writeFixtureConfig, REPO_ROOT, type CliCase } from "./helpers.ts";

const WORK = join(tmpdir(), "remote-cli-tests");
const FILE = join(WORK, "payload.txt");
const DIR = join(WORK, "bundle");
const ENV_FILE = join(WORK, ".env");

beforeAll(() => {
  writeFixtureConfig();
  mkdirSync(join(DIR, "sub"), { recursive: true });
  writeFileSync(FILE, "payload\n");
  writeFileSync(ENV_FILE, "KEY=fixture\n");
  writeFileSync(join(DIR, "a.txt"), "a\n");
});

afterAll(() => rmSync(WORK, { recursive: true, force: true }));

/** Register a table of cases as individual tests. */
function runCases(cases: CliCase[]): void {
  for (const c of cases) {
    test(c.name, () => {
      const { output, code } = runCli(...c.args);

      for (const needle of c.expect ?? []) expect(output).toContain(needle);
      for (const needle of c.reject ?? []) expect(output).not.toContain(needle);
      if (c.fails) expect(code).not.toBe(0);
    });
  }
}

describe("destination resolution", () => {
  runCases([
    {
      name: "relative path mirrors its structure under appPath",
      args: ["--scp", "testbox", "./package.json", "--dry-run"],
      expect: ["deploy@192.0.2.1:/var/www/app", "-> /var/www/app/package.json"],
    },
    {
      name: "relative path with --to overrides the mirrored path",
      args: ["--scp", "testbox", "./package.json", "--to", "dist/p.json", "--dry-run"],
      expect: ["-> /var/www/app/dist/p.json"],
      reject: ["/var/www/app/package.json"],
    },
    {
      name: "absolute --to is used verbatim, ignoring appPath",
      args: ["--scp", "testbox", "./package.json", "--to", "/opt/drop/p.json", "--dry-run"],
      expect: ["-> /opt/drop/p.json"],
    },
    {
      name: "absolute local path with relative --to lands under appPath",
      args: ["--scp", "testbox", FILE, "--to", "releases/payload.txt", "--dry-run"],
      expect: ["-> /var/www/app/releases/payload.txt"],
    },
    {
      name: "absolute local path without --to is rejected, naming the flag",
      args: ["--scp", "testbox", FILE, "--dry-run"],
      expect: ["Absolute local path needs --to"],
      fails: true,
    },
    {
      name: "--to rejects path traversal",
      args: ["--scp", "testbox", "./package.json", "--to", "/opt/../etc/passwd", "--dry-run"],
      expect: ["unsafe characters"],
      fails: true,
    },
  ]);
});

describe("flag validation", () => {
  runCases([
    {
      name: "the server written before --scp fails instead of printing help with exit 0",
      args: ["testbox", "--scp", FILE, "--to", "/tmp/x"],
      expect: ["--scp takes the server, then the local path"],
      reject: ["USAGE"],
      fails: true,
    },
    {
      name: "a leading unknown flag fails by name",
      args: ["--bogus", "testbox"],
      expect: ["Unknown flag: --bogus"],
      fails: true,
    },
    {
      name: "an unknown long flag is rejected by name",
      args: ["--scp", "testbox", "./package.json", "--bogus", "--dry-run"],
      expect: ["Unknown flag: --bogus"],
      fails: true,
    },
    {
      name: "an unknown short flag is rejected by name",
      args: ["--scp", "testbox", "./package.json", "-x", "--dry-run"],
      expect: ["Unknown flag: -x"],
      fails: true,
    },
    {
      name: "--to with no value errors instead of consuming the next flag",
      args: ["--scp", "testbox", "./package.json", "--to", "--dry-run"],
      expect: ["--to requires a value"],
      fails: true,
    },
    {
      name: "--to does not swallow a flag belonging to another command",
      args: ["--scp", "testbox", "./package.json", "--to", "--exclude", "--dry-run"],
      expect: ["--to requires a value"],
      fails: true,
    },
    {
      name: "--exclude with no value errors",
      args: ["--sync", "testbox", "./src", "--exclude", "--dry-run"],
      expect: ["--exclude requires a value"],
      fails: true,
    },
    {
      name: "--flags accepts a dash-leading value",
      args: ["--sync", "testbox", "./src", "--flags", "-avz --progress", "--dry-run"],
      expect: ["rsync -avz --progress"],
      reject: ["requires a value"],
    },
    {
      name: "--exclude is repeatable",
      args: ["--sync", "testbox", "./src", "--exclude", "*.log", "--exclude", "*.tmp", "--dry-run"],
      expect: ["--exclude *.log", "--exclude *.tmp"],
    },
  ]);
});

describe("--scp construction", () => {
  runCases([
    {
      name: "passes keepalive, connect-timeout and host-key options",
      args: ["--scp", "testbox", "./package.json", "--dry-run"],
      expect: [
        "-o StrictHostKeyChecking=accept-new",
        "-o ConnectTimeout=30",
        "-o ServerAliveInterval=15",
        "-o ServerAliveCountMax=4",
      ],
    },
    {
      name: "adds -p for a non-default port",
      args: ["--scp", "altbox", "./package.json", "--dry-run"],
      expect: ["-p 2222"],
    },
    {
      // -P is scp's spelling and can never appear: rsync carries the port as -p.
      name: "omits the port option for the default port",
      args: ["--scp", "testbox", "./package.json", "--dry-run"],
      expect: ["-o StrictHostKeyChecking"],
      reject: ["-p 2222", "-p 22 "],
    },
    {
      name: "a directory is accepted and its contents sent, not nested",
      args: ["--scp", "testbox", DIR, "--to", "releases/bundle", "--dry-run"],
      expect: [`${DIR}/ `, "@192.0.2.1:/var/www/app/releases/bundle"],
    },
    {
      name: "a missing file is refused",
      args: ["--scp", "testbox", "./no-such-file.txt", "--dry-run"],
      expect: ["does not exist"],
      fails: true,
    },
    {
      name: "dry-run reports no transfer",
      args: ["--scp", "testbox", "./package.json", "--dry-run"],
      expect: ["DRY RUN"],
      reject: ["Sent "],
    },
    {
      name: "an explicit destination creates the remote parent via --rsync-path",
      args: ["--scp", "testbox", "./package.json", "--to", "deep/nest/p.json", "--dry-run"],
      expect: ['--rsync-path=mkdir -p "/var/www/app/deep/nest" && rsync'],
    },
    {
      name: "a directory destination creates the destination itself, not its parent",
      args: ["--scp", "testbox", DIR, "--to", "releases/bundle", "--dry-run"],
      expect: ['--rsync-path=mkdir -p "/var/www/app/releases/bundle" && rsync'],
    },
    {
      name: "a mirrored destination creates its remote parent too",
      args: ["--scp", "testbox", "./src/types.ts", "--dry-run"],
      expect: ['--rsync-path=mkdir -p "/var/www/app/src" && rsync', "@192.0.2.1:/var/www/app/src/types.ts"],
    },
  ]);
});

describe("rsync command construction", () => {
  runCases([
    {
      name: "a relative source is sent to its mirrored path without --relative",
      args: ["--sync", "testbox", "./src", "--dry-run"],
      expect: ["rsync -avz ", `${REPO_ROOT}/src/ `, "@192.0.2.1:/var/www/app/src"],
    },
    {
      name: "a fused R passed through --flags is dropped",
      args: ["--sync", "testbox", DIR, "--to", "releases/bundle", "--flags", "-avzR", "--dry-run"],
      expect: ["rsync -avz "],
      reject: ["-avzR"],
    },
    {
      name: "a digit-fused R passed through --flags is dropped",
      args: ["--sync", "testbox", "./package.json", "--flags", "-4avR --relative", "--dry-run"],
      expect: ["rsync -4av "],
      reject: ["-4avR", "--relative"],
    },
    {
      name: "a file matching a default exclude is refused instead of creating a folder",
      args: ["--scp", "testbox", ENV_FILE, "--to", ".env", "--dry-run"],
      expect: ["excluded from uploads"],
      fails: true,
    },
    {
      name: "a file matching --exclude is refused",
      args: ["--scp", "testbox", "./package.json", "--exclude", "*.json", "--dry-run"],
      expect: ["excluded from uploads"],
      fails: true,
    },
    {
      name: "a mirrored path through an excluded folder is refused without --to",
      args: ["--sync", "testbox", "./node_modules", "--dry-run"],
      expect: ["excluded from uploads"],
      fails: true,
    },
    {
      name: "an excluded folder is sent when --to names the destination",
      args: ["--sync", "testbox", "./node_modules", "--to", "deps", "--dry-run"],
      expect: ["@192.0.2.1:/var/www/app/deps"],
    },
    {
      name: "a file path ending in a slash is refused",
      args: ["--scp", "testbox", "./package.json/", "--dry-run"],
      expect: ["cannot end with a slash"],
      fails: true,
    },
    {
      name: "a file path ending in /. is refused",
      args: ["--scp", "testbox", "./package.json/.", "--dry-run"],
      expect: ["cannot end with a slash"],
      fails: true,
    },
    {
      name: "an exclude passed through --flags also refuses the file",
      args: ["--scp", "testbox", "./package.json", "--flags", "-avz --exclude=package.json", "--dry-run"],
      expect: ["excluded from uploads"],
      fails: true,
    },
    {
      name: "an --include passed through --flags leaves the decision to rsync",
      args: ["--scp", "testbox", ENV_FILE, "--to", ".env", "--flags", "-avz --include=.env", "--dry-run"],
      expect: ["Would run:"],
    },
    {
      name: "brace patterns are literal, as rsync reads them",
      args: ["--scp", "testbox", "./package.json", "--exclude", "{package,other}.json", "--dry-run"],
      expect: ["Would run:"],
    },
    {
      name: "the refusal gives a pipe command with the destination filled in",
      args: ["--scp", "testbox", ENV_FILE, "--to", "shared/.env", "--dry-run"],
      expect: [`"cat > /var/www/app/shared/.env" < "${ENV_FILE}"`],
      fails: true,
    },
    {
      name: "the excluded-folder refusal gives the --to that would send it",
      args: ["--sync", "testbox", "./node_modules", "--dry-run"],
      expect: ['--to "node_modules"'],
      fails: true,
    },
    {
      name: "an unrelated --include in --flags does not lift the refusal",
      args: ["--scp", "testbox", ENV_FILE, "--to", ".env", "--flags", "-avz --include=*.php", "--dry-run"],
      expect: ["excluded from uploads"],
      fails: true,
    },
    {
      name: "a directory source gets a trailing slash so contents are not nested",
      args: ["--sync", "testbox", DIR, "--to", "releases/bundle", "--dry-run"],
      expect: [`${DIR}/ `, "@192.0.2.1:/var/www/app/releases/bundle"],
    },
    {
      name: "a file source gets no trailing slash",
      args: ["--sync", "testbox", FILE, "--to", "releases/payload.txt", "--dry-run"],
      expect: [`${FILE} `],
      reject: [`${FILE}/`],
    },
    {
      name: "absolute source without --to is rejected",
      args: ["--sync", "testbox", DIR, "--dry-run"],
      expect: ["Absolute local path needs --to"],
      fails: true,
    },
  ]);
});

describe("failure reporting", () => {
  runCases([
    {
      name: "a real transfer never reports a stack trace or the deleted mkdir stage",
      args: ["--scp", "testbox", "./package.json", "--to", "/tmp/x.txt"],
      reject: [
        "Unexpected error",
        "at loadAndEvaluateModule",
        "Failed to create remote directory",
        "Sent ",
      ],
    },
    {
      name: "a spawned ssh is given a connect deadline, so an unreachable host cannot stall forever",
      args: ["--scp", "testbox", "./package.json", "--to", "/tmp/x.txt"],
      expect: ["-o ConnectTimeout=30"],
    },
  ]);
});

// Asserts on stdout/stderr separately. The merged `output` field cannot tell
// these apart, so a case written against it passes whichever stream the banner
// uses — which is how the banner sat on stdout undetected.
describe("stream separation", () => {
  test("the banner goes to stderr, never stdout", () => {
    const { stdout, stderr } = runCli("--scp", "testbox", "./package.json", "--dry-run");

    expect(stderr).toContain("[Test Box]");
    expect(stderr).toContain("DRY RUN");
    expect(stdout).not.toContain("[Test Box]");
    expect(stdout).not.toContain("DRY RUN");
  });

  test("--dry-run keeps `Would run:` on stdout as its primary output", () => {
    const { stdout } = runCli("--scp", "testbox", "./package.json", "--dry-run");

    expect(stdout).toContain("Would run:");
    expect(stdout).toContain("rsync");
  });

  test("an error and its hint share stderr, leaving stdout empty", () => {
    const { stdout, stderr, code } = runCli(
      "--scp",
      "nope-no-such-server",
      "./package.json",
      "--dry-run"
    );

    expect(stderr).toContain("not found");
    expect(stdout.trim()).toBe("");
    expect(code).not.toBe(0);
  });

  test("--list stays on stdout: it is the command's own output, not decoration", () => {
    const { stdout } = runCli("--list");

    expect(stdout).toContain("testbox");
  });
});

describe("server matching", () => {
  runCases([
    {
      name: "matches by tag",
      args: ["--scp", "alt", "./package.json", "--dry-run"],
      expect: ["/srv/alt"],
    },
    {
      name: "an unmatched server is refused",
      args: ["--scp", "nope-no-such-server", "./package.json", "--dry-run"],
      expect: ["not found"],
      fails: true,
    },
  ]);
});
