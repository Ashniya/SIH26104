// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title VoiceAuditLedger
 * @notice VaniTrust AI Privacy-Preserving Voice Audit Ledger.
 * Anchors cryptographic SHA-256 hashes of voice detection events and enrollments on Ethereum Sepolia.
 * ZERO raw biometric data is ever stored on-chain or processed off the edge.
 */
contract VoiceAuditLedger {
    address public owner;

    struct DetectionAuditRecord {
        bytes32 eventIdHash;       // Hash of event identifier
        bytes32 dataHash;          // SHA-256 of (eventId, timestamp, classification, spoof_prob)
        uint32 timestamp;          // Unix timestamp
        uint16 spoofProbabilityBP; // Basis points (e.g. 9420 = 94.20%)
        bool isSynthetic;          // True if flagged as synthetic clone
        bytes32 modelVersionHash;  // Hash of AASIST/ResNet model version string
    }

    struct EnrolledIdentityRecord {
        bytes32 identityHash;      // One-way cryptographic hash of corporate user ID
        bytes32 voiceprintHash;    // Irreversible 256-bit centroid hash (NO raw audio / embeddings)
        uint32 enrolledAt;
        bool isActive;
    }

    // Mapping: eventIdHash => DetectionAuditRecord
    mapping(bytes32 => DetectionAuditRecord) public detectionRecords;
    
    // Mapping: identityHash => EnrolledIdentityRecord
    mapping(bytes32 => EnrolledIdentityRecord) public enrolledIdentities;

    // Ordered list of recorded event hashes for audit sequencing
    bytes32[] public eventHistory;

    event DetectionRecorded(
        bytes32 indexed eventIdHash,
        bytes32 indexed dataHash,
        bool isSynthetic,
        uint16 spoofProbabilityBP,
        uint32 timestamp
    );

    event IdentityEnrolled(
        bytes32 indexed identityHash,
        bytes32 indexed voiceprintHash,
        uint32 enrolledAt
    );

    modifier onlyOwner() {
        require(msg.sender == owner, "Unauthorized: Only VaniTrust Oracle can record audits");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    /**
     * @notice Records an immutable detection audit leaf.
     */
    function recordDetection(
        bytes32 _eventIdHash,
        bytes32 _dataHash,
        uint16 _spoofProbabilityBP,
        bool _isSynthetic,
        bytes32 _modelVersionHash
    ) external onlyOwner {
        require(detectionRecords[_eventIdHash].timestamp == 0, "Record already exists on-chain");

        DetectionAuditRecord memory record = DetectionAuditRecord({
            eventIdHash: _eventIdHash,
            dataHash: _dataHash,
            timestamp: uint32(block.timestamp),
            spoofProbabilityBP: _spoofProbabilityBP,
            isSynthetic: _isSynthetic,
            modelVersionHash: _modelVersionHash
        });

        detectionRecords[_eventIdHash] = record;
        eventHistory.push(_eventIdHash);

        emit DetectionRecorded(_eventIdHash, _dataHash, _isSynthetic, _spoofProbabilityBP, uint32(block.timestamp));
    }

    /**
     * @notice Verifies if a presented SHA-256 hash matches the on-chain recorded leaf.
     */
    function verifyAuditIntegrity(bytes32 _eventIdHash, bytes32 _expectedDataHash)
        external
        view
        returns (bool isValid, uint32 recordedTimestamp, bool isSynthetic, uint16 spoofProbabilityBP)
    {
        DetectionAuditRecord memory rec = detectionRecords[_eventIdHash];
        if (rec.timestamp == 0) {
            return (false, 0, false, 0);
        }
        bool valid = (rec.dataHash == _expectedDataHash);
        return (valid, rec.timestamp, rec.isSynthetic, rec.spoofProbabilityBP);
    }

    /**
     * @notice Returns total number of immutable audit logs stored.
     */
    function getTotalRecords() external view returns (uint256) {
        return eventHistory.length;
    }
}
