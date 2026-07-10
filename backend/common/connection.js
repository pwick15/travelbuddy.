/**
 * Shared connection utility functions.
 */

/**
 * Clean connection object by removing internal UI/ThreeJS properties
 * before storage or serialization.
 * @param {Object} c - The connection object
 * @returns {Object} Cleaned connection object
 */
export function cleanConnection(c) {
  const cleaned = { ...c };
  delete cleaned.__threeObjPoint;
  delete cleaned.people;
  delete cleaned.clusterSize;
  delete cleaned.isCluster;
  delete cleaned.isClusterMember;
  return cleaned;
}
