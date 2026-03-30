// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title TrustRegistry
 * @author TrustLayer
 * @notice On-chain reputation registry for the TrustLayer protocol.
 *         Stores job completions, star ratings, and loan repayment behavior
 *         per wallet address. Used by TrustLayer's scoring engine as a
 *         verifiable, tamper-proof data source.
 */
contract TrustRegistry {
    // ── Structs ──────────────────────────────────────────────────────────────
    struct Record {
        uint256 jobsCompleted;
        uint256 totalRating;    // Cumulative sum of 1–5 star ratings
        uint256 ratingCount;    // Number of ratings received
        uint256 loansRepaid;
        uint256 loansDefaulted;
        uint256 lastUpdated;    // Block timestamp of last write
    }

    // ── State ─────────────────────────────────────────────────────────────────
    address public owner;
    mapping(address => Record) private records;
    mapping(address => bool) public authorizedRecorders;
    mapping(bytes32 => bool) public completedJobs;

    // ── Events ─────────────────────────────────────────────────────────────────
    event JobRecorded(address indexed wallet, uint8 rating, uint256 timestamp);
    event LoanRecorded(address indexed wallet, bool repaid, uint256 timestamp);
    event RecorderAuthorized(address indexed recorder, bool status);
    event OwnershipTransferred(address indexed oldOwner, address indexed newOwner);

    // ── Errors ─────────────────────────────────────────────────────────────────
    error Unauthorized();
    error InvalidRating();
    error ZeroAddress();

    // ── Modifiers ──────────────────────────────────────────────────────────────
    modifier onlyOwner() {
        if (msg.sender != owner) revert Unauthorized();
        _;
    }

    modifier onlyRecorder() {
        if (!authorizedRecorders[msg.sender] && msg.sender != owner) {
            revert Unauthorized();
        }
        _;
    }

    // ── Constructor ──────────────────────────────────────────────────────────
    constructor() {
        owner = msg.sender;
        authorizedRecorders[msg.sender] = true;
        emit RecorderAuthorized(msg.sender, true);
    }

    // ── Write Functions ──────────────────────────────────────────────────────

    /**
     * @notice Record a completed job and the client's star rating.
     * @param wallet  The freelancer's wallet address.
     * @param rating  Star rating from 1 to 5.
     * @param jobId   Unique identifier for the job to prevent duplicate ratings.
     */
    function recordJobCompletion(address wallet, uint8 rating, bytes32 jobId) external onlyRecorder {
        if (wallet == address(0)) revert ZeroAddress();
        if (rating < 1 || rating > 5) revert InvalidRating();
        if (completedJobs[jobId]) revert("Job already recorded");

        completedJobs[jobId] = true;

        Record storage r = records[wallet];
        r.jobsCompleted += 1;
        r.totalRating += rating;
        r.ratingCount += 1;
        r.lastUpdated = block.timestamp;

        emit JobRecorded(wallet, rating, block.timestamp);
    }

    /**
     * @notice Record a loan repayment or default event.
     * @param wallet  The borrower's wallet address.
     * @param repaid  True if repaid, false if defaulted.
     */
    function recordLoan(address wallet, bool repaid) external onlyRecorder {
        if (wallet == address(0)) revert ZeroAddress();

        Record storage r = records[wallet];
        if (repaid) {
            r.loansRepaid += 1;
        } else {
            r.loansDefaulted += 1;
        }
        r.lastUpdated = block.timestamp;

        emit LoanRecorded(wallet, repaid, block.timestamp);
    }

    // ── Read Functions ────────────────────────────────────────────────────────

    /**
     * @notice Get the full reputation record for a wallet.
     */
    function getRecord(address wallet) external view returns (Record memory) {
        return records[wallet];
    }

    /**
     * @notice Get the average star rating (scaled by 100 to avoid decimals).
     *         e.g., 450 = 4.50 stars.
     */
    function getAverageRating(address wallet) external view returns (uint256) {
        Record storage r = records[wallet];
        if (r.ratingCount == 0) return 0;
        return (r.totalRating * 100) / r.ratingCount;
    }

    /**
     * @notice Get the loan repayment rate (scaled by 100).
     *         e.g., 8000 = 80.00%.
     */
    function getRepaymentRate(address wallet) external view returns (uint256) {
        Record storage r = records[wallet];
        uint256 total = r.loansRepaid + r.loansDefaulted;
        if (total == 0) return 0;
        return (r.loansRepaid * 10000) / total;
    }

    // ── Admin ─────────────────────────────────────────────────────────────────

    function setRecorder(address recorder, bool status) external onlyOwner {
        if (recorder == address(0)) revert ZeroAddress();
        authorizedRecorders[recorder] = status;
        emit RecorderAuthorized(recorder, status);
    }

    function transferOwnership(address newOwner) external onlyOwner {
        if (newOwner == address(0)) revert ZeroAddress();
        emit OwnershipTransferred(owner, newOwner);
        owner = newOwner;
    }
}
