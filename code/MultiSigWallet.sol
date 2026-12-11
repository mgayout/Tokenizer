// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

contract MultiSigWallet {

    using SafeERC20 for IERC20;

    // Token ERC-20 gere par le wallet
    IERC20 public immutable token;

    // Liste des proprietaires
    address[] public owners;

    // Verification des proprietaires
    mapping(address => bool) public isOwner;

    // Nombre de confirmations necessaires
    uint256 public requiredConfirmations;

    // Structure d'une transaction
    struct Transaction {
        address to;
        uint256 amount;
        bool executed;
        uint256 confirmations;
    }

    // Liste des transactions
    Transaction[] public transactions;

    // Confirmations par transaction et proprietaire
    mapping(uint256 => mapping(address => bool))
        public isConfirmed;

    // Evenements
    event TransactionSubmitted(
        uint256 indexed transactionId,
        address indexed owner,
        address indexed to,
        uint256 amount
    );

    event TransactionConfirmed(
        uint256 indexed transactionId,
        address indexed owner
    );

    event ConfirmationRevoked(
        uint256 indexed transactionId,
        address indexed owner
    );

    event TransactionExecuted(
        uint256 indexed transactionId
    );

    // Autoriser uniquement les proprietaires
    modifier onlyOwner() {
        require(isOwner[msg.sender], "Not an owner");
        _;
    }

    // Verifier l'existence d'une transaction
    modifier transactionExists(uint256 transactionId) {
        require(
            transactionId < transactions.length,
            "Transaction does not exist"
        );
        _;
    }

    // Verifier qu'une transaction n'est pas executee
    modifier notExecuted(uint256 transactionId) {
        require(
            !transactions[transactionId].executed,
            "Transaction already executed"
        );
        _;
    }

    // Constructeur
    constructor(
        address tokenAddress,
        address[] memory _owners,
        uint256 _requiredConfirmations
    ) {
        require(
            tokenAddress != address(0),
            "Invalid token"
        );

        require(
            _owners.length > 0,
            "Owners required"
        );

        require(
            _requiredConfirmations > 0 &&
            _requiredConfirmations <= _owners.length,
            "Invalid confirmations"
        );

        token = IERC20(tokenAddress);

        for (uint256 i = 0; i < _owners.length; i++) {

            address owner = _owners[i];

            require(
                owner != address(0),
                "Invalid owner"
            );

            require(
                !isOwner[owner],
                "Duplicate owner"
            );

            isOwner[owner] = true;
            owners.push(owner);
        }

        requiredConfirmations = _requiredConfirmations;
    }

    // Proposer un transfert
    function submitTransaction(
        address to,
        uint256 amount
    ) external onlyOwner {

        require(to != address(0), "Invalid recipient");
        require(amount > 0, "Invalid amount");

        uint256 transactionId = transactions.length;

        transactions.push(
            Transaction({
                to: to,
                amount: amount,
                executed: false,
                confirmations: 0
            })
        );

        emit TransactionSubmitted(
            transactionId,
            msg.sender,
            to,
            amount
        );
    }

    // Confirmer une transaction
    function confirmTransaction(
        uint256 transactionId
    )
        external
        onlyOwner
        transactionExists(transactionId)
        notExecuted(transactionId)
    {
        require(
            !isConfirmed[transactionId][msg.sender],
            "Already confirmed"
        );

        isConfirmed[transactionId][msg.sender] = true;

        transactions[transactionId].confirmations++;

        emit TransactionConfirmed(
            transactionId,
            msg.sender
        );
    }

    // Revoquer une confirmation
    function revokeConfirmation(
        uint256 transactionId
    )
        external
        onlyOwner
        transactionExists(transactionId)
        notExecuted(transactionId)
    {
        require(
            isConfirmed[transactionId][msg.sender],
            "Not confirmed"
        );

        isConfirmed[transactionId][msg.sender] = false;

        transactions[transactionId].confirmations--;

        emit ConfirmationRevoked(
            transactionId,
            msg.sender
        );
    }

    // Executer une transaction
    function executeTransaction(
        uint256 transactionId
    )
        external
        onlyOwner
        transactionExists(transactionId)
        notExecuted(transactionId)
    {
        Transaction storage transaction =
            transactions[transactionId];

        require(
            transaction.confirmations >= requiredConfirmations,
            "Not enough confirmations"
        );

        // Mettre a jour l'etat avant le transfert
        transaction.executed = true;

        // Transferer les tokens ERC-20
        token.safeTransfer(
            transaction.to,
            transaction.amount
        );

        emit TransactionExecuted(transactionId);
    }

    // Nombre total de transactions
    function getTransactionCount()
        external
        view
        returns (uint256)
    {
        return transactions.length;
    }

    // Solde du wallet en tokens
    function getBalance()
        external
        view
        returns (uint256)
    {
        return token.balanceOf(address(this));
    }

    // Liste des proprietaires
    function getOwners()
        external
        view
        returns (address[] memory)
    {
        return owners;
    }
}