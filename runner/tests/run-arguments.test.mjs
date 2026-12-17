import { describe, expect, it } from 'vitest'
import { RunArguments } from '../run-arguments.mjs'

describe('RunArguments', () => {
  describe('parse', () => {
    it('returns doctor false, no base revision and no problems for no arguments', () => {
      expect(RunArguments.parse([])).toEqual({
        doctor: false,
        baseRevision: null,
        assessSettings: false,
        problems: [],
      })
    })

    it('returns the revision after --base', () => {
      expect(RunArguments.parse(['--base', 'origin/main'])).toEqual({
        doctor: false,
        baseRevision: 'origin/main',
        assessSettings: false,
        problems: [],
      })
    })

    it('returns both for --base=origin/main with --doctor', () => {
      expect(RunArguments.parse(['--base=origin/main', '--doctor'])).toEqual({
        doctor: true,
        baseRevision: 'origin/main',
        assessSettings: false,
        problems: [],
      })
    })

    it('returns a problem naming the missing revision when --base is the last argument', () => {
      expect(RunArguments.parse(['--base']).problems).toEqual([
        '--base needs a revision, such as --base origin/main',
      ])
    })

    it('reads a dashed argument after --base as the next argument, not a revision', () => {
      expect(RunArguments.parse(['--base', '--doctor'])).toEqual({
        doctor: true,
        baseRevision: null,
        assessSettings: false,
        problems: ['--base needs a revision, such as --base origin/main'],
      })
    })

    it('returns a problem when --base is given twice', () => {
      expect(RunArguments.parse(['--base', 'a', '--base=b'])).toEqual({
        doctor: false,
        baseRevision: 'a',
        assessSettings: false,
        problems: ['--base is given twice'],
      })
    })

    it('returns the unknown-argument problem naming every argument for --verbose', () => {
      expect(RunArguments.parse(['--verbose']).problems).toEqual([
        'unknown argument --verbose; the arguments are --doctor, --base <revision> and --assess-settings',
      ])
    })

    it('returns assessSettings true with no problems for --assess-settings alone', () => {
      expect(RunArguments.parse(['--assess-settings'])).toEqual({
        doctor: false,
        baseRevision: null,
        assessSettings: true,
        problems: [],
      })
    })

    it('returns the takes-no-other-argument problem for --assess-settings with --doctor', () => {
      expect(RunArguments.parse(['--assess-settings', '--doctor']).problems).toEqual([
        '--assess-settings takes no other argument',
      ])
    })

    it('returns the takes-no-other-argument problem for --assess-settings with --base origin/main', () => {
      expect(RunArguments.parse(['--assess-settings', '--base', 'origin/main']).problems).toEqual([
        '--assess-settings takes no other argument',
      ])
    })

    it('returns only the missing-revision problem for --assess-settings with a --base that has no revision', () => {
      expect(RunArguments.parse(['--assess-settings', '--base']).problems).toEqual([
        '--base needs a revision, such as --base origin/main',
      ])
    })
  })
})
