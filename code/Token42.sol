// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract Token42 is ERC20 {

    constructor() ERC20("42Token", "42TK") {
        _mint(msg.sender, 1000000 * 10 ** decimals());
    }

}