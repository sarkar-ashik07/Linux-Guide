/**
 * The course database, as SQL text.
 *
 * Generated once by `scripts/generate-fixture.ts` and checked in, for the same
 * reason `vsh` fixtures carry fixed timestamps: a result table printed in a
 * lesson has to be the table the learner sees. Nothing here is built at run
 * time.
 *
 * Exported for the curriculum's gates, which load it into a database of their
 * own to check that no lesson names a table or a column that is not here.
 */

export { FIXTURE_SQL } from './data';
