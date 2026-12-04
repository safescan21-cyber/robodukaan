// HMI & PLC communication error codes – generated from the AutomationDirect C-more Micro manual, Appendix A
// (Panel & PLC Error Code Tables, EA1-TCL-M 2nd Ed. Rev. C) plus the standard Modbus exception codes.
// Re-generate with deploy/fault-data/appxa_gen.py rather than editing by hand.
import type { DriveBrand } from "./fault-codes";

export const COMM_BRANDS: DriveBrand[] = [
 {
  "slug": "cmore",
  "brand": "AutomationDirect C-more Micro HMI",
  "short": "C-more HMI",
  "kind": "comm",
  "series": "C-more Micro-Graphic panels (EA1 series)",
  "intro": "C-more Micro HMI panels show communication errors as P-codes across the top of the screen (e.g. “P001: PLC COM Time Out”). P499 means the PLC itself returned an error – look up the hex value in the PLC's table.",
  "codes": [
   {
    "code": "P001",
    "name": "PLC Com Time Out",
    "causes": [
     "A timeout occurred after sending a request to the PLC."
    ],
    "aliases": [
     "P001: PLC Com Time Out"
    ],
    "check": [
     "Check the serial / network cable, connectors and shield earthing",
     "Check that baud rate, parity, data bits, stop bits and station / node address match on the HMI and PLC",
     "Power-cycle the HMI and PLC; if the error stays, check the PLC's own error log"
    ]
   },
   {
    "code": "P002",
    "name": "NAK Received",
    "causes": [
     "A negative acknowledgement (NAK) control code has been generated during a read/write request."
    ],
    "aliases": [
     "P002: NAK Received"
    ],
    "check": [
     "Check the serial / network cable, connectors and shield earthing",
     "Check that baud rate, parity, data bits, stop bits and station / node address match on the HMI and PLC",
     "Power-cycle the HMI and PLC; if the error stays, check the PLC's own error log"
    ]
   },
   {
    "code": "P003",
    "name": "EOT Received",
    "causes": [
     "An end of transmission has been sent by PLC in response to a read/write/setbit request."
    ],
    "aliases": [
     "P003: EOT Received"
    ],
    "check": [
     "Check the serial / network cable, connectors and shield earthing",
     "Check that baud rate, parity, data bits, stop bits and station / node address match on the HMI and PLC",
     "Power-cycle the HMI and PLC; if the error stays, check the PLC's own error log"
    ]
   },
   {
    "code": "P004",
    "name": "STX is Not Found",
    "causes": [
     "A Start of Text (STX) control code was not found in the data packet received from the PLC."
    ],
    "aliases": [
     "P004: STX is Not Found"
    ],
    "check": [
     "Check the serial / network cable, connectors and shield earthing",
     "Check that baud rate, parity, data bits, stop bits and station / node address match on the HMI and PLC",
     "Power-cycle the HMI and PLC; if the error stays, check the PLC's own error log"
    ]
   },
   {
    "code": "P005",
    "name": "ETX/ETB NotFound",
    "causes": [
     "Neither an End of Text (ETX) nor an End of Transmission Block (ETB) control code was found in the data packet received from the PLC."
    ],
    "aliases": [
     "P005: ETX/ETB NotFound"
    ],
    "check": [
     "Check the serial / network cable, connectors and shield earthing",
     "Check that baud rate, parity, data bits, stop bits and station / node address match on the HMI and PLC",
     "Power-cycle the HMI and PLC; if the error stays, check the PLC's own error log"
    ]
   },
   {
    "code": "P006",
    "name": "LRC Not Match",
    "causes": [
     "There was an incorrect Longitudinal Redundancy Check (LRC) control code in the communications packet received from the PLC. This is an indication that the data in the packet is corrupted."
    ],
    "aliases": [
     "P006: LRC Not Match"
    ],
    "check": [
     "Check the serial / network cable, connectors and shield earthing",
     "Check that baud rate, parity, data bits, stop bits and station / node address match on the HMI and PLC",
     "Power-cycle the HMI and PLC; if the error stays, check the PLC's own error log"
    ]
   },
   {
    "code": "P007",
    "name": "CRC Not Match",
    "causes": [
     "There was an incorrect Cyclic Redundancy Check (CRC) control code in the communications packet received from the PLC. This is an indication that the data in the packet is corrupted."
    ],
    "aliases": [
     "P007: CRC Not Match"
    ],
    "check": [
     "Check the serial / network cable, connectors and shield earthing",
     "Check that baud rate, parity, data bits, stop bits and station / node address match on the HMI and PLC",
     "Power-cycle the HMI and PLC; if the error stays, check the PLC's own error log"
    ]
   },
   {
    "code": "P008",
    "name": "Address NotMatch",
    "causes": [
     "The address value returned in the data packet from the PLC is incorrect."
    ],
    "aliases": [
     "P008: Address NotMatch"
    ],
    "check": [
     "Check the serial / network cable, connectors and shield earthing",
     "Check that baud rate, parity, data bits, stop bits and station / node address match on the HMI and PLC",
     "Power-cycle the HMI and PLC; if the error stays, check the PLC's own error log"
    ]
   },
   {
    "code": "P009",
    "name": "Re.INV.FUN.Code",
    "causes": [
     "The function code returned in the data packet from the PLC is incorrect."
    ],
    "aliases": [
     "P009: Re.INV.FUN.Code"
    ],
    "check": [
     "Check the serial / network cable, connectors and shield earthing",
     "Check that baud rate, parity, data bits, stop bits and station / node address match on the HMI and PLC",
     "Power-cycle the HMI and PLC; if the error stays, check the PLC's own error log"
    ]
   },
   {
    "code": "P010",
    "name": "DataSizeNotMatch",
    "causes": [
     "There are an incorrect number of bytes found in the data packet returned from the PLC."
    ],
    "aliases": [
     "P010: DataSizeNotMatch"
    ],
    "check": [
     "Check the serial / network cable, connectors and shield earthing",
     "Check that baud rate, parity, data bits, stop bits and station / node address match on the HMI and PLC",
     "Power-cycle the HMI and PLC; if the error stays, check the PLC's own error log"
    ]
   },
   {
    "code": "P011",
    "name": "INV.Val.FUN.Code",
    "causes": [
     "There is an invalid value in the function code."
    ],
    "aliases": [
     "P011: INV.Val.FUN.Code"
    ],
    "check": [
     "Check the serial / network cable, connectors and shield earthing",
     "Check that baud rate, parity, data bits, stop bits and station / node address match on the HMI and PLC",
     "Power-cycle the HMI and PLC; if the error stays, check the PLC's own error log"
    ]
   },
   {
    "code": "P012",
    "name": "INVALID COMMAND",
    "causes": [
     "There was an invalid command sent to the PLC that wasn’t recognized by the PLC."
    ],
    "aliases": [
     "P012: INVALID COMMAND"
    ],
    "check": [
     "Check the serial / network cable, connectors and shield earthing",
     "Check that baud rate, parity, data bits, stop bits and station / node address match on the HMI and PLC",
     "Power-cycle the HMI and PLC; if the error stays, check the PLC's own error log"
    ]
   },
   {
    "code": "P013",
    "name": "ENQ Received",
    "causes": [
     "If the data packet does not include a negative acknowledgement (NAK - 0x15 value) in the defined packet field, then an enquiry (ENQ) control code error will be displayed."
    ],
    "aliases": [
     "P013: ENQ Received"
    ],
    "check": [
     "Check the serial / network cable, connectors and shield earthing",
     "Check that baud rate, parity, data bits, stop bits and station / node address match on the HMI and PLC",
     "Power-cycle the HMI and PLC; if the error stays, check the PLC's own error log"
    ]
   },
   {
    "code": "P014",
    "name": "TransID NotMatch",
    "causes": [
     "This error will be displayed if after checking the Transaction ID Byte in the data packet, there is no match to what was requested."
    ],
    "aliases": [
     "P014: TransID NotMatch"
    ],
    "check": [
     "Check the serial / network cable, connectors and shield earthing",
     "Check that baud rate, parity, data bits, stop bits and station / node address match on the HMI and PLC",
     "Power-cycle the HMI and PLC; if the error stays, check the PLC's own error log"
    ]
   },
   {
    "code": "P015",
    "name": "Device Not Found",
    "causes": [
     "A PLC device designated as Device could not be found."
    ],
    "aliases": [
     "P015: Device Not Found"
    ],
    "check": [
     "Check the serial / network cable, connectors and shield earthing",
     "Check that baud rate, parity, data bits, stop bits and station / node address match on the HMI and PLC",
     "Power-cycle the HMI and PLC; if the error stays, check the PLC's own error log"
    ]
   },
   {
    "code": "P016",
    "name": "DataByte Com.Err",
    "causes": [
     "The data part of the packet received contains 0 bytes of data."
    ],
    "aliases": [
     "P016: DataByte Com.Err"
    ],
    "check": [
     "Check the serial / network cable, connectors and shield earthing",
     "Check that baud rate, parity, data bits, stop bits and station / node address match on the HMI and PLC",
     "Power-cycle the HMI and PLC; if the error stays, check the PLC's own error log"
    ]
   },
   {
    "code": "P017",
    "name": "Out of Add.Range",
    "causes": [
     "The touch panel requested a file number larger than 255."
    ],
    "aliases": [
     "P017: Out of Add.Range"
    ],
    "check": [
     "Check the serial / network cable, connectors and shield earthing",
     "Check that baud rate, parity, data bits, stop bits and station / node address match on the HMI and PLC",
     "Power-cycle the HMI and PLC; if the error stays, check the PLC's own error log"
    ]
   },
   {
    "code": "P019",
    "name": "Parity Error",
    "causes": [
     "Parity error occurred."
    ],
    "aliases": [
     "P019: Parity Error"
    ],
    "check": [
     "Check the serial / network cable, connectors and shield earthing",
     "Check that baud rate, parity, data bits, stop bits and station / node address match on the HMI and PLC",
     "Power-cycle the HMI and PLC; if the error stays, check the PLC's own error log"
    ]
   },
   {
    "code": "P020",
    "name": "Can’tOpenS.Port",
    "causes": [
     "Can’t open serial port"
    ],
    "aliases": [
     "P020: Can’tOpenS.Port"
    ],
    "check": [
     "Check the serial / network cable, connectors and shield earthing",
     "Check that baud rate, parity, data bits, stop bits and station / node address match on the HMI and PLC",
     "Power-cycle the HMI and PLC; if the error stays, check the PLC's own error log"
    ]
   },
   {
    "code": "P021",
    "name": "PLC# Not Match",
    "causes": [
     "PLC Number does not match"
    ],
    "aliases": [
     "P021: PLC# Not Match"
    ],
    "check": [
     "Check the serial / network cable, connectors and shield earthing",
     "Check that baud rate, parity, data bits, stop bits and station / node address match on the HMI and PLC",
     "Power-cycle the HMI and PLC; if the error stays, check the PLC's own error log"
    ]
   },
   {
    "code": "P022",
    "name": "Can’t Reset DCB",
    "causes": [
     "Unable to reset the Data Communications Bit"
    ],
    "aliases": [
     "P022: Can’t Reset DCB"
    ],
    "check": [
     "Check the serial / network cable, connectors and shield earthing",
     "Check that baud rate, parity, data bits, stop bits and station / node address match on the HMI and PLC",
     "Power-cycle the HMI and PLC; if the error stays, check the PLC's own error log"
    ]
   },
   {
    "code": "P023",
    "name": "Not Connected",
    "causes": [
     "Cable not connected properly"
    ],
    "aliases": [
     "P023: Not Connected"
    ],
    "check": [
     "Check the serial / network cable, connectors and shield earthing",
     "Check that baud rate, parity, data bits, stop bits and station / node address match on the HMI and PLC",
     "Power-cycle the HMI and PLC; if the error stays, check the PLC's own error log"
    ]
   },
   {
    "code": "P024",
    "name": "No Other Dev.",
    "causes": [
     "Cannot detect other devices"
    ],
    "aliases": [
     "P024: No Other Dev."
    ],
    "check": [
     "Check the serial / network cable, connectors and shield earthing",
     "Check that baud rate, parity, data bits, stop bits and station / node address match on the HMI and PLC",
     "Power-cycle the HMI and PLC; if the error stays, check the PLC's own error log"
    ]
   },
   {
    "code": "P025",
    "name": "PollingListErr.",
    "causes": [
     "Panel not in polling list"
    ],
    "aliases": [
     "P025: PollingListErr."
    ],
    "check": [
     "Check the serial / network cable, connectors and shield earthing",
     "Check that baud rate, parity, data bits, stop bits and station / node address match on the HMI and PLC",
     "Power-cycle the HMI and PLC; if the error stays, check the PLC's own error log"
    ]
   },
   {
    "code": "P026",
    "name": "PLC Conn. Time Out",
    "causes": [
     "PLC Connection Time Out"
    ],
    "aliases": [
     "P026: PLC Conn. Time Out"
    ],
    "check": [
     "Check the serial / network cable, connectors and shield earthing",
     "Check that baud rate, parity, data bits, stop bits and station / node address match on the HMI and PLC",
     "Power-cycle the HMI and PLC; if the error stays, check the PLC's own error log"
    ]
   },
   {
    "code": "P027",
    "name": "Memory Error",
    "causes": [
     "Memory Type Incorrect"
    ],
    "aliases": [
     "P027: Memory Error"
    ],
    "check": [
     "Check the serial / network cable, connectors and shield earthing",
     "Check that baud rate, parity, data bits, stop bits and station / node address match on the HMI and PLC",
     "Power-cycle the HMI and PLC; if the error stays, check the PLC's own error log"
    ]
   },
   {
    "code": "P028",
    "name": "No Response",
    "causes": [
     "PLC failed to Respond: %PLC Node#%??"
    ],
    "aliases": [
     "P028: No Response"
    ],
    "check": [
     "Check the serial / network cable, connectors and shield earthing",
     "Check that baud rate, parity, data bits, stop bits and station / node address match on the HMI and PLC",
     "Power-cycle the HMI and PLC; if the error stays, check the PLC's own error log"
    ]
   },
   {
    "code": "P499",
    "name": "ErrCode Received -> Recv .Err Code XXXX",
    "causes": [
     "A PLC generated error code with a hexadecimal value of XXXX has been returned from the PLC. * See the explanation for error code P499 proceeding each set of PLC error code tables."
    ],
    "aliases": [
     "P499: ErrCode Received -> Recv .Err Code XXXX"
    ],
    "check": [
     "Check the serial / network cable, connectors and shield earthing",
     "Check that baud rate, parity, data bits, stop bits and station / node address match on the HMI and PLC",
     "Power-cycle the HMI and PLC; if the error stays, check the PLC's own error log"
    ]
   },
   {
    "code": "P500",
    "name": "Can’tWriteS.Port",
    "causes": [
     "Data cannot be written to the Serial port. Data was sent to the PLC via the Serial Port. If this error shows on the Panel, it indicates a Hardware Problem."
    ],
    "aliases": [
     "P500: Can’tWriteS.Port"
    ],
    "check": [
     "Check the serial / network cable, connectors and shield earthing",
     "Check that baud rate, parity, data bits, stop bits and station / node address match on the HMI and PLC",
     "Power-cycle the HMI and PLC; if the error stays, check the PLC's own error log"
    ]
   },
   {
    "code": "P700",
    "name": "RD.Buff.MEM Full",
    "causes": [
     "There was an error while allocating memory for the read buffer. When this error is displayed, a memory leak may have occurred."
    ],
    "aliases": [
     "P700: RD.Buff.MEM Full"
    ],
    "check": [
     "Check the serial / network cable, connectors and shield earthing",
     "Check that baud rate, parity, data bits, stop bits and station / node address match on the HMI and PLC",
     "Power-cycle the HMI and PLC; if the error stays, check the PLC's own error log"
    ]
   },
   {
    "code": "P701",
    "name": "INV.PLC Address",
    "causes": [
     "Request to inaccessible memory from the HMI layer to the PLC protocol layer. This error is an indication that there is a problem in the HMI layer."
    ],
    "aliases": [
     "P701: INV.PLC Address"
    ],
    "check": [
     "Check the serial / network cable, connectors and shield earthing",
     "Check that baud rate, parity, data bits, stop bits and station / node address match on the HMI and PLC",
     "Power-cycle the HMI and PLC; if the error stays, check the PLC's own error log"
    ]
   },
   {
    "code": "P702",
    "name": "INV.FUN.Code",
    "causes": [
     "A Read/Write/SetBit request has been sent to an invalid memory area. This error is an indication that there is a problem in the HMI layer."
    ],
    "aliases": [
     "P702: INV.FUN.Code"
    ],
    "check": [
     "Check the serial / network cable, connectors and shield earthing",
     "Check that baud rate, parity, data bits, stop bits and station / node address match on the HMI and PLC",
     "Power-cycle the HMI and PLC; if the error stays, check the PLC's own error log"
    ]
   },
   {
    "code": "P703",
    "name": "WRT.PLC.ReadOnly",
    "causes": [
     "A PLC Write request was made to the PLC’s Read-Only memory area.This error is an indication that there is a problem in the HMI layer or the PLC protocol layer."
    ],
    "aliases": [
     "P703: WRT.PLC.ReadOnly"
    ],
    "check": [
     "Check the serial / network cable, connectors and shield earthing",
     "Check that baud rate, parity, data bits, stop bits and station / node address match on the HMI and PLC",
     "Power-cycle the HMI and PLC; if the error stays, check the PLC's own error log"
    ]
   }
  ]
 },
 {
  "slug": "modbus",
  "brand": "Modbus RTU exception codes",
  "short": "Modbus",
  "kind": "comm",
  "series": "Modbus RTU / ASCII (CLICK, DirectLOGIC Modbus, Modicon, any Modbus device)",
  "intro": "Modbus exception codes are returned by a slave device when it cannot carry out a request. On HMIs they often appear as a hex value, e.g. P499 0x0002 on C-more panels.",
  "codes": [
   {
    "code": "0x01",
    "name": "Illegal Function",
    "causes": [
     "The function code received in the query is not an allowable action for the server (or slave). This may be because the function code is only applicable to newer devices and was not implemented in the unit selected. It could also indicate that the server (or slave) is in the wrong state to process a request of this type, for example because it is unconfigured and is being asked to return registered values."
    ],
    "aliases": [
     "0x0001",
     "exception 1",
     "error 1"
    ],
    "check": [
     "Check the register / coil address and quantity against the slave device's Modbus map (watch for 0- vs 1-based addressing)",
     "Check the function code the master uses is supported by the slave",
     "Check slave ID, baud rate and parity settings"
    ]
   },
   {
    "code": "0x02",
    "name": "Illegal Data Address",
    "causes": [
     "The data address received in the query is not an allowable address for the server (or slave). More specifically, the combination of reference number and transfer length is invalid. For a controller with 100 registers, the PDU addresses the first register as 0, and the last one as 99. If a request is submitted with a starting register address of 96 and a quantity of registers of 4, then the request will successfully operate (address-wise at least) on registers 96, 97, 98, 99. If a request is submitted with a starting register of 96 and a quantity of registers of 5, then the request will fail with Exception code 0x02 “Illegal Data Address” since it attempts to operate on registers 96, 97, 98, 99 and 100, and there is no register with address 100."
    ],
    "aliases": [
     "0x0002",
     "exception 2",
     "error 2"
    ],
    "check": [
     "Check the register / coil address and quantity against the slave device's Modbus map (watch for 0- vs 1-based addressing)",
     "Check the function code the master uses is supported by the slave",
     "Check slave ID, baud rate and parity settings"
    ]
   },
   {
    "code": "0x03",
    "name": "Illegal Data Value",
    "causes": [
     "A value contained in the query data field is not an allowable value for server (or slave). This indicates a fault in the structure of the remainder of a complex request, such as that the implied length is incorrect. It specifically does NOT mean that a data item submitted for storage in a register has a value outside the expectation of the application program, since the Modbus protocol is unaware of the significance of any particular value of any particular register."
    ],
    "aliases": [
     "0x0003",
     "exception 3",
     "error 3"
    ],
    "check": [
     "Check the register / coil address and quantity against the slave device's Modbus map (watch for 0- vs 1-based addressing)",
     "Check the function code the master uses is supported by the slave",
     "Check slave ID, baud rate and parity settings"
    ]
   },
   {
    "code": "0x04",
    "name": "Slave Device Failure",
    "causes": [
     "An unrecoverable error occurred while the server (or slave) was attempting to perform the requested action."
    ],
    "aliases": [
     "0x0004",
     "exception 4",
     "error 4"
    ],
    "check": [
     "Check the register / coil address and quantity against the slave device's Modbus map (watch for 0- vs 1-based addressing)",
     "Check the function code the master uses is supported by the slave",
     "Check slave ID, baud rate and parity settings"
    ]
   },
   {
    "code": "0x05",
    "name": "Acknowledge – request accepted, still processing",
    "causes": [
     "The slave accepted a long-running request and is still processing it; the master should poll again later."
    ],
    "aliases": [
     "exception 5",
     "error 5"
    ],
    "check": [
     "Check the register / coil address and quantity against the slave device's Modbus map (watch for 0- vs 1-based addressing)",
     "Check the function code the master uses is supported by the slave",
     "Check slave ID, baud rate and parity settings"
    ]
   },
   {
    "code": "0x06",
    "name": "Slave device busy",
    "causes": [
     "The slave is busy with another long request; the master should retry later."
    ],
    "aliases": [
     "exception 6",
     "error 6"
    ],
    "check": [
     "Check the register / coil address and quantity against the slave device's Modbus map (watch for 0- vs 1-based addressing)",
     "Check the function code the master uses is supported by the slave",
     "Check slave ID, baud rate and parity settings"
    ]
   },
   {
    "code": "0x08",
    "name": "Memory parity error",
    "causes": [
     "The slave found a parity error while reading a file / record area (function 20 / 21)."
    ],
    "aliases": [
     "exception 8",
     "error 8"
    ],
    "check": [
     "Check the register / coil address and quantity against the slave device's Modbus map (watch for 0- vs 1-based addressing)",
     "Check the function code the master uses is supported by the slave",
     "Check slave ID, baud rate and parity settings"
    ]
   },
   {
    "code": "0x0A",
    "name": "Gateway path unavailable",
    "causes": [
     "A gateway could not set up the path to the target device – usually a gateway configuration or overload problem."
    ],
    "aliases": [
     "exception 10",
     "error 10"
    ],
    "check": [
     "Check the register / coil address and quantity against the slave device's Modbus map (watch for 0- vs 1-based addressing)",
     "Check the function code the master uses is supported by the slave",
     "Check slave ID, baud rate and parity settings"
    ]
   },
   {
    "code": "0x0B",
    "name": "Gateway target device failed to respond",
    "causes": [
     "The gateway got no reply from the target device – check that it is powered, connected and set to the right ID."
    ],
    "aliases": [
     "exception 11",
     "error 11"
    ],
    "check": [
     "Check the register / coil address and quantity against the slave device's Modbus map (watch for 0- vs 1-based addressing)",
     "Check the function code the master uses is supported by the slave",
     "Check slave ID, baud rate and parity settings"
    ]
   }
  ]
 },
 {
  "slug": "automationdirect-plc",
  "brand": "AutomationDirect PLC (Do-more, Productivity, DirectLOGIC)",
  "short": "AutomationDirect",
  "kind": "comm",
  "series": "Do-more, Productivity3000, DirectLOGIC K-Sequence",
  "intro": "Errors returned by AutomationDirect PLCs to a connected HMI (shown as P499 + hex value on C-more panels).",
  "codes": [
   {
    "code": "P3000 0x0001",
    "name": "The function code received in the query is not an allowable action for the server (or…",
    "causes": [
     "The function code received in the query is not an allowable action for the server (or slave). This may be because the function code is only applicable to newer devices and was not implemented in the unit selected. It could also indicate that the server (or slave) is in the wrong state to process a request of this type, for example because it is unconfigured and is being asked to return registered values."
    ],
    "aliases": [
     "Productivity 0x0001"
    ],
    "check": [
     "Check the PLC mode / keyswitch, permissions and password settings",
     "Make sure the HMI tag database matches the PLC project (re-import tags after changes)",
     "Check cabling and noise if messages are corrupted"
    ]
   },
   {
    "code": "P3000 0x0002",
    "name": "Address out of range",
    "causes": [
     "Check to make sure that the C-more Micro Graphic tag and System ID match the Productivity3000 Programming Software Tag Name and System ID. The project file in the Productivity3000 system and the imported CSV into C-more Micro Graphic must be in sync with each other."
    ],
    "aliases": [
     "Productivity 0x0002"
    ],
    "check": [
     "Check the PLC mode / keyswitch, permissions and password settings",
     "Make sure the HMI tag database matches the PLC project (re-import tags after changes)",
     "Check cabling and noise if messages are corrupted"
    ]
   },
   {
    "code": "P3000 0x0003",
    "name": "A value contained in the query data field is not an allowable value for the server (or…",
    "causes": [
     "A value contained in the query data field is not an allowable value for the server (or slave). This indicates a fault in the structure of the remainder of a complex request, such as that the implied length is incorrect. It specifically does NOT mean that a data item submitted for storage in a register has a value outside the expectation of the application program, since the Modbus protocol is unaware of the significance of any particular value of any particular register."
    ],
    "aliases": [
     "Productivity 0x0003"
    ],
    "check": [
     "Check the PLC mode / keyswitch, permissions and password settings",
     "Make sure the HMI tag database matches the PLC project (re-import tags after changes)",
     "Check cabling and noise if messages are corrupted"
    ]
   },
   {
    "code": "P3000 0x0004",
    "name": "An unrecoverable error occurred while the server (or slave) was attempting to perform…",
    "causes": [
     "An unrecoverable error occurred while the server (or slave) was attempting to perform the requested action."
    ],
    "aliases": [
     "Productivity 0x0004"
    ],
    "check": [
     "Check the PLC mode / keyswitch, permissions and password settings",
     "Make sure the HMI tag database matches the PLC project (re-import tags after changes)",
     "Check cabling and noise if messages are corrupted"
    ]
   },
   {
    "code": "Do-more 0x01",
    "name": "Unknown Command",
    "causes": [
     "Occurs when a message has been corrupted or protocol version is mismatched. Check versions and update appropriately. If versions are correct, check cabling, routing and switches for bad packets."
    ],
    "check": [
     "Check the PLC mode / keyswitch, permissions and password settings",
     "Make sure the HMI tag database matches the PLC project (re-import tags after changes)",
     "Check cabling and noise if messages are corrupted"
    ]
   },
   {
    "code": "Do-more 0x02",
    "name": "Out of Sessions",
    "causes": [
     "Too many devices connected to the CPU. Reduce the number of devices connected."
    ],
    "check": [
     "Check the PLC mode / keyswitch, permissions and password settings",
     "Make sure the HMI tag database matches the PLC project (re-import tags after changes)",
     "Check cabling and noise if messages are corrupted"
    ]
   },
   {
    "code": "Do-more 0x03",
    "name": "Illegal Operation",
    "causes": [
     "Occurs when permission level is not sufficient for the operation performed by the panel. Increase the permission level to correct the problem."
    ],
    "check": [
     "Check the PLC mode / keyswitch, permissions and password settings",
     "Make sure the HMI tag database matches the PLC project (re-import tags after changes)",
     "Check cabling and noise if messages are corrupted"
    ]
   },
   {
    "code": "Do-more 0x04",
    "name": "Invalid Session",
    "causes": [
     "Session number does match for sending device. Re-establish connection by power cycling or sending updated project."
    ],
    "check": [
     "Check the PLC mode / keyswitch, permissions and password settings",
     "Make sure the HMI tag database matches the PLC project (re-import tags after changes)",
     "Check cabling and noise if messages are corrupted"
    ]
   },
   {
    "code": "Do-more 0x05",
    "name": "Out of Range",
    "causes": [
     "Invalid address exists. Ensure that address range is expanded and load configuration to the CPU."
    ],
    "check": [
     "Check the PLC mode / keyswitch, permissions and password settings",
     "Make sure the HMI tag database matches the PLC project (re-import tags after changes)",
     "Check cabling and noise if messages are corrupted"
    ]
   },
   {
    "code": "Do-more 0x06",
    "name": "Invalid Argument",
    "causes": [
     "Occurs when message cannot be parsed correctly. Could occur from noise or faulty wiring."
    ],
    "check": [
     "Check the PLC mode / keyswitch, permissions and password settings",
     "Make sure the HMI tag database matches the PLC project (re-import tags after changes)",
     "Check cabling and noise if messages are corrupted"
    ]
   },
   {
    "code": "Do-more 0x07",
    "name": "Program Update Active",
    "causes": [
     "Wait until program update is complete."
    ],
    "check": [
     "Check the PLC mode / keyswitch, permissions and password settings",
     "Make sure the HMI tag database matches the PLC project (re-import tags after changes)",
     "Check cabling and noise if messages are corrupted"
    ]
   },
   {
    "code": "Do-more 0x08",
    "name": "No Token",
    "causes": [
     "Occurs when client attempts to update the project without first acquiring the program update token."
    ],
    "check": [
     "Check the PLC mode / keyswitch, permissions and password settings",
     "Make sure the HMI tag database matches the PLC project (re-import tags after changes)",
     "Check cabling and noise if messages are corrupted"
    ]
   },
   {
    "code": "Do-more 0x09",
    "name": "Program Update Inhibited",
    "causes": [
     "Occurs when client attempts to update the project while ST21 is true. This allows the customer to use the program to prevent the project from being updated."
    ],
    "check": [
     "Check the PLC mode / keyswitch, permissions and password settings",
     "Make sure the HMI tag database matches the PLC project (re-import tags after changes)",
     "Check cabling and noise if messages are corrupted"
    ]
   },
   {
    "code": "Do-more 0x0A",
    "name": "System Configuration Update Active",
    "causes": [
     "Wait until System Configuration update is complete to continue communications."
    ],
    "check": [
     "Check the PLC mode / keyswitch, permissions and password settings",
     "Make sure the HMI tag database matches the PLC project (re-import tags after changes)",
     "Check cabling and noise if messages are corrupted"
    ]
   },
   {
    "code": "Do-more 0x0B",
    "name": "Invalid Mode",
    "causes": [
     "Ensure that the switch on the CPU is in Term mode."
    ],
    "check": [
     "Check the PLC mode / keyswitch, permissions and password settings",
     "Make sure the HMI tag database matches the PLC project (re-import tags after changes)",
     "Check cabling and noise if messages are corrupted"
    ]
   },
   {
    "code": "Do-more 0x0C",
    "name": "Mode Change Active",
    "causes": [
     "Occurs when a PLC mode change is attempted while a mode change is in progress. In some cases it takes several scans for a mode change."
    ],
    "check": [
     "Check the PLC mode / keyswitch, permissions and password settings",
     "Make sure the HMI tag database matches the PLC project (re-import tags after changes)",
     "Check cabling and noise if messages are corrupted"
    ]
   },
   {
    "code": "Do-more 0x0D",
    "name": "Mode Locked",
    "causes": [
     "Occurs when mode change is attempted and keyswitch is not in Term."
    ],
    "check": [
     "Check the PLC mode / keyswitch, permissions and password settings",
     "Make sure the HMI tag database matches the PLC project (re-import tags after changes)",
     "Check cabling and noise if messages are corrupted"
    ]
   },
   {
    "code": "Do-more 0x0E",
    "name": "Invalid Password",
    "causes": [
     "Enter Do-more password in Password field of C -more Micro Panel Manager for this device."
    ],
    "check": [
     "Check the PLC mode / keyswitch, permissions and password settings",
     "Make sure the HMI tag database matches the PLC project (re-import tags after changes)",
     "Check cabling and noise if messages are corrupted"
    ]
   },
   {
    "code": "Do-more 0x0F",
    "name": "Resource Locked",
    "causes": [
     "Occurs when trying to update a tag that is forced. Force must be removed in order to update the tag."
    ],
    "check": [
     "Check the PLC mode / keyswitch, permissions and password settings",
     "Make sure the HMI tag database matches the PLC project (re-import tags after changes)",
     "Check cabling and noise if messages are corrupted"
    ]
   },
   {
    "code": "Do-more 0x010",
    "name": "Doc Update Active",
    "causes": [
     "Occurs when someone attempts to access the documentation file while it is being written back to ROM."
    ],
    "check": [
     "Check the PLC mode / keyswitch, permissions and password settings",
     "Make sure the HMI tag database matches the PLC project (re-import tags after changes)",
     "Check cabling and noise if messages are corrupted"
    ]
   },
   {
    "code": "Do-more 0x011",
    "name": "Invalid Driver",
    "causes": [
     "Occurs when attempting to read driver data from a driver that doesn’t exist."
    ],
    "check": [
     "Check the PLC mode / keyswitch, permissions and password settings",
     "Make sure the HMI tag database matches the PLC project (re-import tags after changes)",
     "Check cabling and noise if messages are corrupted"
    ]
   },
   {
    "code": "Do-more 0x012",
    "name": "Invalid Driver Data",
    "causes": [
     "Occurs when attempting to read a driver data type that isn’t valid."
    ],
    "check": [
     "Check the PLC mode / keyswitch, permissions and password settings",
     "Make sure the HMI tag database matches the PLC project (re-import tags after changes)",
     "Check cabling and noise if messages are corrupted"
    ]
   },
   {
    "code": "Do-more 0x013",
    "name": "Shared RAM write failed",
    "causes": [
     "Occurs when attempting to read or write to a module’s shared RAM and it fails. Usually occurs when the module has gone bad."
    ],
    "check": [
     "Check the PLC mode / keyswitch, permissions and password settings",
     "Make sure the HMI tag database matches the PLC project (re-import tags after changes)",
     "Check cabling and noise if messages are corrupted"
    ]
   },
   {
    "code": "K-Seq 01F8",
    "name": "Error setting value",
    "causes": [
     "Error setting value."
    ],
    "aliases": [
     "DirectLOGIC 01F8"
    ],
    "check": [
     "Check the PLC mode / keyswitch, permissions and password settings",
     "Make sure the HMI tag database matches the PLC project (re-import tags after changes)",
     "Check cabling and noise if messages are corrupted"
    ]
   },
   {
    "code": "K-Seq 020D",
    "name": "Error in key mode",
    "causes": [
     "Error in key mode."
    ],
    "aliases": [
     "DirectLOGIC 020D"
    ],
    "check": [
     "Check the PLC mode / keyswitch, permissions and password settings",
     "Make sure the HMI tag database matches the PLC project (re-import tags after changes)",
     "Check cabling and noise if messages are corrupted"
    ]
   },
   {
    "code": "K-Seq 021C",
    "name": "Password protected",
    "causes": [
     "Password protected."
    ],
    "aliases": [
     "DirectLOGIC 021C"
    ],
    "check": [
     "Check the PLC mode / keyswitch, permissions and password settings",
     "Make sure the HMI tag database matches the PLC project (re-import tags after changes)",
     "Check cabling and noise if messages are corrupted"
    ]
   }
  ]
 },
 {
  "slug": "allen-bradley-df1",
  "brand": "Allen-Bradley DF1 / DH485 status codes",
  "short": "AB DF1",
  "kind": "comm",
  "series": "MicroLogix, SLC 500, PLC-5, ControlLogix, CompactLogix (DF1 / DH485)",
  "intro": "Allen-Bradley PLCs return STS / EXT STS status codes on DF1 and DH485 links. HMIs show them as a 4-digit hex value: remote STS (high nibble), local STS (low nibble) and the EXT STS byte – e.g. F017 = EXT STS 0x17 “type mismatch”.",
  "codes": [
   {
    "code": "STS 0x10",
    "name": "Illegal command or format",
    "causes": [
     "Illegal command or format."
    ],
    "aliases": [
     "DF1 0x10",
     "DH485 0x10"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "STS 0x20",
    "name": "Host has a problem and will not communicate",
    "causes": [
     "Host has a problem and will not communicate."
    ],
    "aliases": [
     "DF1 0x20",
     "DH485 0x20"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "STS 0x30",
    "name": "Remote node host is missing, disconnected, or shut down",
    "causes": [
     "Remote node host is missing, disconnected, or shut down."
    ],
    "aliases": [
     "DF1 0x30",
     "DH485 0x30"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "STS 0x40",
    "name": "Host could not complete function due to hardware fault",
    "causes": [
     "Host could not complete function due to hardware fault."
    ],
    "aliases": [
     "DF1 0x40",
     "DH485 0x40"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "STS 0x50",
    "name": "Addressing problem or memory protect rungs",
    "causes": [
     "Addressing problem or memory protect rungs."
    ],
    "aliases": [
     "DF1 0x50",
     "DH485 0x50"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "STS 0x60",
    "name": "Function not allowed due to command protection selection",
    "causes": [
     "Function not allowed due to command protection selection."
    ],
    "aliases": [
     "DF1 0x60",
     "DH485 0x60"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "STS 0x70",
    "name": "Processor is in Program Mode",
    "causes": [
     "Processor is in Program Mode."
    ],
    "aliases": [
     "DF1 0x70",
     "DH485 0x70"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "STS 0x80",
    "name": "Compatibility mode file missing or communication zone problem",
    "causes": [
     "Compatibility mode file missing or communication zone problem."
    ],
    "aliases": [
     "DF1 0x80",
     "DH485 0x80"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "STS 0x90",
    "name": "Remote node cannot buffer command",
    "causes": [
     "Remote node cannot buffer command."
    ],
    "aliases": [
     "DF1 0x90",
     "DH485 0x90"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "STS 0xA0",
    "name": "Wait ACK (1775 KA buffer full)",
    "causes": [
     "Wait ACK (1775 KA buffer full)."
    ],
    "aliases": [
     "DF1 0xA0",
     "DH485 0xA0"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "STS 0xB0",
    "name": "Remote node problem due to download",
    "causes": [
     "Remote node problem due to download."
    ],
    "aliases": [
     "DF1 0xB0",
     "DH485 0xB0"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "STS 0xC0",
    "name": "Wait ACK (1775 KA buffer full)",
    "causes": [
     "Wait ACK (1775 KA buffer full)."
    ],
    "aliases": [
     "DF1 0xC0",
     "DH485 0xC0"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "Local STS 0x1",
    "name": "DST node is out of buffer space",
    "causes": [
     "DST node is out of buffer space."
    ],
    "aliases": [
     "DF1 0x1",
     "DH485 0x1"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "Local STS 0x2",
    "name": "Cannot guarantee delivery",
    "causes": [
     "link layer. (The remote node specified does not ACK command.)"
    ],
    "aliases": [
     "DF1 0x2",
     "DH485 0x2"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "Local STS 0x3",
    "name": "Duplicate token holder detected",
    "causes": [
     "Duplicate token holder detected."
    ],
    "aliases": [
     "DF1 0x3",
     "DH485 0x3"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "Local STS 0x4",
    "name": "Local port is disconnected",
    "causes": [
     "Local port is disconnected."
    ],
    "aliases": [
     "DF1 0x4",
     "DH485 0x4"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "Local STS 0x5",
    "name": "Application layer timed out waiting for response",
    "causes": [
     "Application layer timed out waiting for response."
    ],
    "aliases": [
     "DF1 0x5",
     "DH485 0x5"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "Local STS 0x6",
    "name": "Duplicate node detected",
    "causes": [
     "Duplicate node detected."
    ],
    "aliases": [
     "DF1 0x6",
     "DH485 0x6"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "Local STS 0x7",
    "name": "Station is offline",
    "causes": [
     "Station is offline."
    ],
    "aliases": [
     "DF1 0x7",
     "DH485 0x7"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "Local STS 0x8",
    "name": "Hardware fault",
    "causes": [
     "Hardware fault."
    ],
    "aliases": [
     "DF1 0x8",
     "DH485 0x8"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "EXT STS 0x1",
    "name": "A field has an illegal value",
    "causes": [
     "A field has an illegal value."
    ],
    "aliases": [
     "DF1 0x1",
     "F001"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "EXT STS 0x2",
    "name": "Fewer levels specified in address than minimum for any address",
    "causes": [
     "Fewer levels specified in address than minimum for any address."
    ],
    "aliases": [
     "DF1 0x2",
     "F002"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "EXT STS 0x3",
    "name": "More levels specified in address than system supports",
    "causes": [
     "More levels specified in address than system supports."
    ],
    "aliases": [
     "DF1 0x3",
     "F003"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "EXT STS 0x4",
    "name": "Symbol not found",
    "causes": [
     "Symbol not found."
    ],
    "aliases": [
     "DF1 0x4",
     "F004"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "EXT STS 0x5",
    "name": "Symbol is of improper format",
    "causes": [
     "Symbol is of improper format."
    ],
    "aliases": [
     "DF1 0x5",
     "F005"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "EXT STS 0x6",
    "name": "Address does not point to something usable",
    "causes": [
     "Address does not point to something usable."
    ],
    "aliases": [
     "DF1 0x6",
     "F006"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "EXT STS 0x7",
    "name": "File is wrong size",
    "causes": [
     "File is wrong size."
    ],
    "aliases": [
     "DF1 0x7",
     "F007"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "EXT STS 0x8",
    "name": "Cannot complete request",
    "causes": [
     "situation has changed since start of the command."
    ],
    "aliases": [
     "DF1 0x8",
     "F008"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "EXT STS 0x9",
    "name": "Data or file size is too large",
    "causes": [
     "Data or file size is too large."
    ],
    "aliases": [
     "DF1 0x9",
     "F009"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "EXT STS 0xA",
    "name": "Transaction size plus word address is too large",
    "causes": [
     "Transaction size plus word address is too large."
    ],
    "aliases": [
     "DF1 0xA",
     "F00A"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "EXT STS 0xB",
    "name": "Access denied",
    "causes": [
     "improper privilege."
    ],
    "aliases": [
     "DF1 0xB",
     "F00B"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "EXT STS 0xC",
    "name": "Condition cannot be generated",
    "causes": [
     "resource is not available."
    ],
    "aliases": [
     "DF1 0xC",
     "F00C"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "EXT STS 0xD",
    "name": "Condition already exists",
    "causes": [
     "resource is readily available."
    ],
    "aliases": [
     "DF1 0xD",
     "F00D"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "EXT STS 0xE",
    "name": "Command cannot be executed",
    "causes": [
     "Command cannot be executed."
    ],
    "aliases": [
     "DF1 0xE",
     "F00E"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "EXT STS 0xF",
    "name": "Histogram overflow",
    "causes": [
     "Histogram overflow."
    ],
    "aliases": [
     "DF1 0xF",
     "F00F"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "EXT STS 0x10",
    "name": "No access",
    "causes": [
     "No access."
    ],
    "aliases": [
     "DF1 0x10",
     "F010"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "EXT STS 0x11",
    "name": "Illegal data type",
    "causes": [
     "Illegal data type."
    ],
    "aliases": [
     "DF1 0x11",
     "F011"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "EXT STS 0x12",
    "name": "Invalid parameter or invalid data",
    "causes": [
     "Invalid parameter or invalid data."
    ],
    "aliases": [
     "DF1 0x12",
     "F012"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "EXT STS 0x13",
    "name": "Address reference exists to deleted area",
    "causes": [
     "Address reference exists to deleted area."
    ],
    "aliases": [
     "DF1 0x13",
     "F013"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "EXT STS 0x14",
    "name": "Command execution failure for unknown reason",
    "causes": [
     "possible PLC 3 histogram overflow."
    ],
    "aliases": [
     "DF1 0x14",
     "F014"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "EXT STS 0x15",
    "name": "Data conversion error",
    "causes": [
     "Data conversion error."
    ],
    "aliases": [
     "DF1 0x15",
     "F015"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "EXT STS 0x16",
    "name": "Scanner not able to communicate with 1771 rack adapter",
    "causes": [
     "Scanner not able to communicate with 1771 rack adapter."
    ],
    "aliases": [
     "DF1 0x16",
     "F016"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "EXT STS 0x17",
    "name": "Type mismatch",
    "causes": [
     "Type mismatch."
    ],
    "aliases": [
     "DF1 0x17",
     "F017"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "EXT STS 0x18",
    "name": "1771 module response was not valid",
    "causes": [
     "1771 module response was not valid."
    ],
    "aliases": [
     "DF1 0x18",
     "F018"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "EXT STS 0x19",
    "name": "Duplicated label",
    "causes": [
     "Duplicated label."
    ],
    "aliases": [
     "DF1 0x19",
     "F019"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "EXT STS 0x22",
    "name": "Remote rack fault",
    "causes": [
     "Remote rack fault."
    ],
    "aliases": [
     "DF1 0x22",
     "F022"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "EXT STS 0x23",
    "name": "Timeout",
    "causes": [
     "Timeout."
    ],
    "aliases": [
     "DF1 0x23",
     "F023"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "EXT STS 0x24",
    "name": "Unknown error",
    "causes": [
     "Unknown error."
    ],
    "aliases": [
     "DF1 0x24",
     "F024"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "EXT STS 0x1A",
    "name": "File is open",
    "causes": [
     "another node owns it."
    ],
    "aliases": [
     "DF1 0x1A",
     "F01A"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "EXT STS 0x1B",
    "name": "Another node is the program owner",
    "causes": [
     "Another node is the program owner."
    ],
    "aliases": [
     "DF1 0x1B",
     "F01B"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "EXT STS 0x1E",
    "name": "Data table element protection violation",
    "causes": [
     "Data table element protection violation."
    ],
    "aliases": [
     "DF1 0x1E",
     "F01E"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "EXT STS 0x1F",
    "name": "Temporary internal problem",
    "causes": [
     "Temporary internal problem."
    ],
    "aliases": [
     "DF1 0x1F",
     "F01F"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "DH485 EXT STS 0x7",
    "name": "Insufficient memory module size (0000h is returned)",
    "causes": [
     "Insufficient memory module size (0000h is returned)."
    ],
    "aliases": [
     "DH485 0x7",
     "F007"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "DH485 EXT STS 0xB",
    "name": "Access denied",
    "causes": [
     "privilege violation."
    ],
    "aliases": [
     "DH485 0xB",
     "F00B"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "DH485 EXT STS 0xC",
    "name": "Resource not available or cannot do",
    "causes": [
     "Resource not available or cannot do."
    ],
    "aliases": [
     "DH485 0xC",
     "F00C"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "DH485 EXT STS 0xE",
    "name": "CMD cannot be executed",
    "causes": [
     "CMD cannot be executed."
    ],
    "aliases": [
     "DH485 0xE",
     "F00E"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "DH485 EXT STS 0x12",
    "name": "Invalid parameter",
    "causes": [
     "Invalid parameter."
    ],
    "aliases": [
     "DH485 0x12",
     "F012"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "DH485 EXT STS 0x14",
    "name": "Failure during processing",
    "causes": [
     "Failure during processing."
    ],
    "aliases": [
     "DH485 0x14",
     "F014"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "DH485 EXT STS 0x19",
    "name": "Duplicate label",
    "causes": [
     "Duplicate label."
    ],
    "aliases": [
     "DH485 0x19",
     "F019"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "DH485 EXT STS 0x1A",
    "name": "File open by another node + owner’s local node address, 1 byte",
    "causes": [
     "File open by another node + owner’s local node address, 1 byte."
    ],
    "aliases": [
     "DH485 0x1A",
     "F01A"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   },
   {
    "code": "DH485 EXT STS 0x1B",
    "name": "Program owned by another node + program owner’s local node address, 1 byte",
    "causes": [
     "Program owned by another node + program owner’s local node address, 1 byte."
    ],
    "aliases": [
     "DH485 0x1B",
     "F01B"
    ],
    "check": [
     "Check the PLC is in Run mode and the file / address used by the HMI exists with the right data type",
     "Check node addresses, baud rate and error check (CRC / BCC) on both ends",
     "Check the cable, 1761-NET-AIC or AIC+ adapter and termination"
    ]
   }
  ]
 },
 {
  "slug": "ge-snpx",
  "brand": "GE Fanuc 90-30 / 90-70 / VersaMax SNPX errors",
  "short": "GE SNPX",
  "kind": "comm",
  "series": "Series 90-30, 90-70, Micro 90, VersaMax (SNP / SNP-X)",
  "intro": "GE Fanuc PLCs return major / minor error codes on SNP and SNP-X serial links (and in COMMREQ status words). HMIs show them as a 4-digit hex value.",
  "codes": [
   {
    "code": "0x0002",
    "name": "Insufficient Privilege",
    "causes": [
     "For Series 90-70 PLC, the minor error code contains the privilege level required for the service request."
    ],
    "aliases": [
     "PLC Error 0x0002"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x0004",
    "name": "Protocol Sequence Error",
    "causes": [
     "The CPU has received a message that is out of order."
    ],
    "aliases": [
     "PLC Error 0x0004"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x0005",
    "name": "Service Request Error, the minor error code contains the specific error code",
    "causes": [
     "Service Request Error, the minor error code contains the specific error code."
    ],
    "aliases": [
     "PLC Error 0x0005"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x0006",
    "name": "Illegal Mailbox Type",
    "causes": [
     "Service request mailbox type is either undefined or unexpected."
    ],
    "aliases": [
     "PLC Error 0x0006"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x0007",
    "name": "The PLC CPU’s Service Request Queue is full",
    "causes": [
     "The master should retry later. It is recommended that the master wait a minimum of 10 msec before sending another service request."
    ],
    "aliases": [
     "PLC Error 0x0007"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x000A",
    "name": "SNP DOS Driver Error",
    "causes": [
     "The minor error code contains the specific error code."
    ],
    "aliases": [
     "PLC Error 0x000A"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x000B",
    "name": "Illegal Service Request",
    "causes": [
     "The requested service is either not defined or not supported. (This value is returned in lieu of the actual 01h value passed in the SNP error message, to avoid confusion with the normal successful COMMREQ completion.)"
    ],
    "aliases": [
     "PLC Error 0x000B"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x000C",
    "name": "Local SNP/SNP-X Error",
    "causes": [
     "An error occurred within the SNP task in the CMM module in this PLC. This error may occur in either an SNP master or an SNP slave. The minor error code contains the specific error code."
    ],
    "aliases": [
     "PLC Error 0x000C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x000D",
    "name": "Remote SNP Error",
    "causes": [
     "An error occurred within the SNP slave task in the CMM module in the remote PLC. The minor error code contains the specific error code."
    ],
    "aliases": [
     "PLC Error 0x000D"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x000E",
    "name": "Autodial Error",
    "causes": [
     "An error occurred while attempting to send a command string to an attached external modem. The minor error code contains the specific error code."
    ],
    "aliases": [
     "PLC Error 0x000E"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x000F",
    "name": "SNP-X slave error",
    "causes": [
     "An error occurred within the SNPX task in the remote slave device. The minor error code contains the specific error code."
    ],
    "aliases": [
     "PLC Error 0x000F"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x0013",
    "name": "Port configurator error",
    "causes": [
     "Port configurator error."
    ],
    "aliases": [
     "PLC Error 0x0013"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x0050",
    "name": "Problem with sending mail to the slave Service Request task",
    "causes": [
     "(Series 90-70 PLC CPUs only)"
    ],
    "aliases": [
     "PLC Error 0x0050"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x0051",
    "name": "Problem with getting mail from the slave Service Request task",
    "causes": [
     "(Series 90-70 PLC CPUs only)"
    ],
    "aliases": [
     "PLC Error 0x0051"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x0055",
    "name": "Slave SNP task timed out before receiving an SRP response",
    "causes": [
     "(Series 90-70 PLC CPUs only)"
    ],
    "aliases": [
     "PLC Error 0x0055"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x0056",
    "name": "Slave SNP task could not find the requested datagram connection",
    "causes": [
     "(Series 90-70 PLC CPUs only)"
    ],
    "aliases": [
     "PLC Error 0x0056"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x0057",
    "name": "Slave SNP task encountered an error in trying to write the datagram",
    "causes": [
     "(Series 90-70 PLC CPUs only)"
    ],
    "aliases": [
     "PLC Error 0x0057"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x0058",
    "name": "Slave SNP task encountered an error in trying to update the datagram",
    "causes": [
     "(Series 90-70 PLC CPUs only)"
    ],
    "aliases": [
     "PLC Error 0x0058"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x010C",
    "name": "WAIT-type COMMREQ is not permitted",
    "causes": [
     "must use NOW AIT-type."
    ],
    "aliases": [
     "PLC Error 0x010C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x010F",
    "name": "The service request code in an X-Request message is unsupported or invalid at this time",
    "causes": [
     "This error may occur if an SNP-X communication session has not been success fully established at the slave device."
    ],
    "aliases": [
     "PLC Error 0x010F"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x020C",
    "name": "COMMREQ command is not supported",
    "causes": [
     "COMMREQ command is not supported."
    ],
    "aliases": [
     "PLC Error 0x020C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x020E",
    "name": "The modem command string length exceeds 250 characters",
    "causes": [
     "The modem command string length exceeds 250 characters."
    ],
    "aliases": [
     "PLC Error 0x020E"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x020F",
    "name": "Insufficient privilege level in the slave PLC CPU for the requested SNP-X service",
    "causes": [
     "Password protection at PLC CPU may be preventing the requested service."
    ],
    "aliases": [
     "PLC Error 0x020F"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x0213",
    "name": "Unsupported COMMREQ",
    "causes": [
     "These errors are only generated when there is no protocol currently being run on a port, and the port receives a COMMREQ. (The port may be disabled or an error has occurred in processing a new configuration)."
    ],
    "aliases": [
     "PLC Error 0x0213"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x030C",
    "name": "SNP communication is not active",
    "causes": [
     "Must initiate a new SNP communication by sending an Attach or Long Attach COMMREQ."
    ],
    "aliases": [
     "PLC Error 0x030C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x030E",
    "name": "COMMREQ Data Block Length is too small",
    "causes": [
     "Output command string data is missing or incomplete."
    ],
    "aliases": [
     "PLC Error 0x030E"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x030F",
    "name": "Invalid slave memory type in X-Request message",
    "causes": [
     "Invalid slave memory type in X-Request message."
    ],
    "aliases": [
     "PLC Error 0x030F"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x0313",
    "name": "Invalid COMMREQ length",
    "causes": [
     "Invalid COMMREQ length."
    ],
    "aliases": [
     "PLC Error 0x0313"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x040C",
    "name": "SNP slave did not respond to Attach message from master",
    "causes": [
     "SNP slave did not respond to Attach message from master."
    ],
    "aliases": [
     "PLC Error 0x040C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x040E",
    "name": "Serial output timeout",
    "causes": [
     "The CMM module was unable to transmit the modem autodial output from the serial port. (May be due to missing CTS signal when the CMM is configured to use hardware flow control.)"
    ],
    "aliases": [
     "PLC Error 0x040E"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x040F",
    "name": "Invalid slave memory address or range in X-Request message",
    "causes": [
     "Invalid slave memory address or range in X-Request message."
    ],
    "aliases": [
     "PLC Error 0x040F"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x0413",
    "name": "Invalid COMMREQ status word location",
    "causes": [
     "Invalid COMMREQ status word location."
    ],
    "aliases": [
     "PLC Error 0x0413"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x050C",
    "name": "Unable to write SNP Status Word to local PLC memory",
    "causes": [
     "may be due to invalid Status Word memory type or address."
    ],
    "aliases": [
     "PLC Error 0x050C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x050E",
    "name": "Response was not received from modem",
    "causes": [
     "Check modem and cable."
    ],
    "aliases": [
     "PLC Error 0x050E"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x050F",
    "name": "Invalid data length in X-Request message",
    "causes": [
     "Data length must be non-zero, and may not exceed decimal 1000 bytes."
    ],
    "aliases": [
     "PLC Error 0x050F"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x0513",
    "name": "Invalid COMMREQ data",
    "causes": [
     "Invalid COMMREQ data."
    ],
    "aliases": [
     "PLC Error 0x0513"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x060C",
    "name": "Master device memory type is not valid in this PLC",
    "causes": [
     "Master device memory type is not valid in this PLC."
    ],
    "aliases": [
     "PLC Error 0x060C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x060E",
    "name": "Modem responded with BUSY",
    "causes": [
     "Modem is unable to complete the requested connection. The remote modem is already in use; retry the connection request at a later time."
    ],
    "aliases": [
     "PLC Error 0x060E"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x060F",
    "name": "X-Buffer data length does not match the service request in X-Request message",
    "causes": [
     "The X-Buffer message length is obtained from the Next Message Length field in the X-Request message; the length of the data within the buffer message is always the message length."
    ],
    "aliases": [
     "PLC Error 0x060F"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x070C",
    "name": "Master device memory address or length is zero",
    "causes": [
     "Master device memory address or length is zero."
    ],
    "aliases": [
     "PLC Error 0x070C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x070E",
    "name": "Modem responded with NO CARRIER",
    "causes": [
     "Modem is unable to complete the requested connection. Check the local and remote modems and the telephone line."
    ],
    "aliases": [
     "PLC Error 0x070E"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x070F",
    "name": "Queue Full indication from Service Request Processor in slave PLC CPU",
    "causes": [
     "The slave is temporarily unable to complete the service request. The master should try again later. It is recommended that the master wait at least 10 msec before repeating the X-Request."
    ],
    "aliases": [
     "PLC Error 0x070F"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x080C",
    "name": "Unable to read or write master device memory locations specified in COMMREQ",
    "causes": [
     "Usually caused by invalid memory address for this PLC. SNP message exchange may have taken place."
    ],
    "aliases": [
     "PLC Error 0x080C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x080E",
    "name": "Modem responded with NO DIALTONE",
    "causes": [
     "Modem is unable to complete the requested connection. Check the modem connections and the telephone line."
    ],
    "aliases": [
     "PLC Error 0x080E"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x080F",
    "name": "Service Request Processor response exceeds 1000 bytes",
    "causes": [
     "the SNP-X slave device cannot return the data in an X-Response message. (This error applies to CMM module only.)"
    ],
    "aliases": [
     "PLC Error 0x080F"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x090C",
    "name": "Master device memory data length exceeds maximum data size of CMM module (2048 bytes)",
    "causes": [
     "Must use a smaller data length. Use multiple COMMREQs if total data length exceeds this maximum value."
    ],
    "aliases": [
     "PLC Error 0x090C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x090E",
    "name": "Modem responded with ERROR",
    "causes": [
     "Modem is unable to complete the requested command. Check the modem command string and modem."
    ],
    "aliases": [
     "PLC Error 0x090E"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x0A0C",
    "name": "Slave device memory type is missing or not valid",
    "causes": [
     "Slave device memory type is missing or not valid."
    ],
    "aliases": [
     "PLC Error 0x0A0C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x0A0E",
    "name": "Modem responded with RING, indicating that the modem is being called by another modem",
    "causes": [
     "Modem is unable to complete the requested command. Retry the modem command at a later time."
    ],
    "aliases": [
     "PLC Error 0x0A0E"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x0B0C",
    "name": "Slave device memory address is missing or zero",
    "causes": [
     "Slave device memory address is missing or zero."
    ],
    "aliases": [
     "PLC Error 0x0B0C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x0B0E",
    "name": "An unknown response was received from the modem",
    "causes": [
     "Modem is unable to complete the requested command. Check the modem command string and modem. The modem response is expected to be either CONNECT or OK."
    ],
    "aliases": [
     "PLC Error 0x0B0E"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x0C0C",
    "name": "COMMREQ Data Block Length is too small",
    "causes": [
     "(When expected COMMREQ length is 6 words or less. An improper length may cause other minor error codes 6-11.)"
    ],
    "aliases": [
     "PLC Error 0x0C0C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x0D0C",
    "name": "Invalid Diagnostic Status Word (DSW) starting word or length",
    "causes": [
     "Invalid Diagnostic Status Word (DSW) starting word or length."
    ],
    "aliases": [
     "PLC Error 0x0D0C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x0E0C",
    "name": "Invalid maximum SNP message data size",
    "causes": [
     "Must be an even value from 42 to 2048."
    ],
    "aliases": [
     "PLC Error 0x0E0C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x0F0C",
    "name": "Invalid Privilege Level",
    "causes": [
     "Must be 0 through 4 or -1."
    ],
    "aliases": [
     "PLC Error 0x0F0C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x100C",
    "name": "Invalid Fault Table selector",
    "causes": [
     "Must be 1 for I/O Fault Table, or 2 for PLC Fault Table."
    ],
    "aliases": [
     "PLC Error 0x100C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x100F",
    "name": "Unexpected Service Request Processor error",
    "causes": [
     "(This error applies to CMM module only; the unexpected SRP error code is saved in the Diagnostic Status Words in the CMM module.)"
    ],
    "aliases": [
     "PLC Error 0x100F"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x110C",
    "name": "Invalid Fault Table starting index",
    "causes": [
     "Must be 1-32 for I/O Fault Table, or 1-16 for PLC."
    ],
    "aliases": [
     "PLC Error 0x110C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x120C",
    "name": "Invalid fault count",
    "causes": [
     "Must be 1-32 for I/O Fault Table, or 1-16 for PLC Fault Table."
    ],
    "aliases": [
     "PLC Error 0x120C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x130C",
    "name": "Invalid Set PLC Date/Time mode",
    "causes": [
     "Must be 1-4."
    ],
    "aliases": [
     "PLC Error 0x130C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x140C",
    "name": "Invalid Set PLC Date/Time date, time, or day-of-week value",
    "causes": [
     "Invalid Set PLC Date/Time date, time, or day-of-week value."
    ],
    "aliases": [
     "PLC Error 0x140C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x150C",
    "name": "Unable to retrieve master device PLC time/date from PLC CPU",
    "causes": [
     "Unable to retrieve master device PLC time/date from PLC CPU."
    ],
    "aliases": [
     "PLC Error 0x150C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x150F",
    "name": "Requested service is not permitted in a Broadcast request",
    "causes": [
     "The master must direct the X-Request message to a specific SNP-X slave device."
    ],
    "aliases": [
     "PLC Error 0x150F"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x160C",
    "name": "Invalid slave PLC type",
    "causes": [
     "Must be 0 for Series 90-70, or 1 for Series 90-30 or Series 90-20."
    ],
    "aliases": [
     "PLC Error 0x160C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x170C",
    "name": "Invalid datagram type",
    "causes": [
     "Must be 01h for normal datagram, or 81h (129) for permanent datagram."
    ],
    "aliases": [
     "PLC Error 0x170C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x180C",
    "name": "Missing or too many datagram point formats",
    "causes": [
     "Must be 1-32."
    ],
    "aliases": [
     "PLC Error 0x180C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x190C",
    "name": "Invalid datagram point format data",
    "causes": [
     "Invalid datagram point format data."
    ],
    "aliases": [
     "PLC Error 0x190C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x1A0C",
    "name": "Datagram area size is too small to include data for all specified point formats",
    "causes": [
     "Datagram area size is too small to include data for all specified point formats."
    ],
    "aliases": [
     "PLC Error 0x1A0C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x1B0C",
    "name": "Invalid number of Control Program Names",
    "causes": [
     "Must be 1-8."
    ],
    "aliases": [
     "PLC Error 0x1B0C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x1C0C",
    "name": "SNP-X Request exceeds maximum data size (1000 bytes)",
    "causes": [
     "Must use a smaller data length. Use multiple COMMREQs if necessary."
    ],
    "aliases": [
     "PLC Error 0x1C0C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x1D0C",
    "name": "Invalid SNP-X communication session type",
    "causes": [
     "Must be 0 for a single slave device, or 1 for multiple slave devices."
    ],
    "aliases": [
     "PLC Error 0x1D0C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x1E0C",
    "name": "Illegal destination SNP ID specified for SNP-X slave",
    "causes": [
     "Must be 0-7 ASCII characters, plus a terminating null character (00h). The Null SNP ID (eight bytes of 00h) may be used to specify any single device. The Broadcast SNP ID (eight bytes of FFh) may be use to specify all slave devices on the serial link."
    ],
    "aliases": [
     "PLC Error 0x1E0C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x1F0C",
    "name": "Destination SNP ID does not match SNP-X session type",
    "causes": [
     "The Broadcast SNP ID is not permitted in a single-slave SNP-X session. The Null SNP ID is not permitted in a multiple-slave SNP-X session."
    ],
    "aliases": [
     "PLC Error 0x1F0C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x200C",
    "name": "Inactivity timeout (T3’)",
    "causes": [
     "The SNP slave has not received any new SNP messages within the configured T3’ time interval."
    ],
    "aliases": [
     "PLC Error 0x200C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x200F",
    "name": "Invalid Message Type field in a received X-Request message",
    "causes": [
     "The message type of an X-Request message must be 58h = ’X’."
    ],
    "aliases": [
     "PLC Error 0x200F"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x210C",
    "name": "A Parity error has occurred on an Attach, Attach Response, or Update Real–time…",
    "causes": [
     "A Parity error has occurred on an Attach, Attach Response, or Update Real–time Datagram message. Communications have not been established."
    ],
    "aliases": [
     "PLC Error 0x210C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x210F",
    "name": "Invalid Next Message Type or Next Message Length field in a received X Request message",
    "causes": [
     "If this request does not use a buffer (0-2 bytes of data), the Next Message Type must be zero. If this request will be followed with a buffer message (more than 2 byte.)), the Next Message Type must be 54h = ’T’, and the Next Message Length must specify the length of the X-Buffer message. Valid X-Buffer message lengths are 9-1008 bytes (data length plus 8 bytes)."
    ],
    "aliases": [
     "PLC Error 0x210F"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x220C",
    "name": "A BCC (Block Check Code) error has occurred on an Attach, Attach Response, or Update…",
    "causes": [
     "A BCC (Block Check Code) error has occurred on an Attach, Attach Response, or Update Realtime Datagram message. Communications have not been established."
    ],
    "aliases": [
     "PLC Error 0x220C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x220F",
    "name": "Invalid Message Type field in a received X-Buffer message",
    "causes": [
     "The message type of an X-Buffer message must be 54h = ’T’."
    ],
    "aliases": [
     "PLC Error 0x220F"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x230C",
    "name": "A Framing or Overrun serial error has occurred on an Attach, Attach Response, or…",
    "causes": [
     "A Framing or Overrun serial error has occurred on an Attach, Attach Response, or Update Realtime Datagram message. Communications have not been established."
    ],
    "aliases": [
     "PLC Error 0x230C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x230F",
    "name": "Invalid Next Message Type field in a received X-Buffer message",
    "causes": [
     "Since an X-Buffer message is never followed by another message, the Next Message Type must always be zero."
    ],
    "aliases": [
     "PLC Error 0x230F"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x240C",
    "name": "An invalid SNP message type was received when an Attach, Attach Response, or Update…",
    "causes": [
     "An invalid SNP message type was received when an Attach, Attach Response, or Update Realtime Datagram message was required. Communications have not been established."
    ],
    "aliases": [
     "PLC Error 0x240C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x250C",
    "name": "An invalid next message length value was specified in an Attach, Attach Response, or…",
    "causes": [
     "An invalid next message length value was specified in an Attach, Attach Response, or Update Realtime Datagram message. Communications have not been established."
    ],
    "aliases": [
     "PLC Error 0x250C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x260C",
    "name": "An unexpected SNP message type was received when an Attach, Attach Response, or Update…",
    "causes": [
     "An unexpected SNP message type was received when an Attach, Attach Response, or Update Realtime Datagram was required. Communications have not been established."
    ],
    "aliases": [
     "PLC Error 0x260C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x270C",
    "name": "Another Break was received while SNP slave was waiting for an Attach or Update…",
    "causes": [
     "Another Break was received while SNP slave was waiting for an Attach or Update Realtime Datagram message."
    ],
    "aliases": [
     "PLC Error 0x270C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x280C",
    "name": "An SNP message has been sent and retried the maximum number of times",
    "causes": [
     "A maximum of two retries are permitted. A retry is caused by a NAK from from the remote SNP device."
    ],
    "aliases": [
     "PLC Error 0x280C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x290C",
    "name": "A received SNP message has been NAKed the maximum number of two times",
    "causes": [
     "The NAKed message may be retransmitted a maximum of two times."
    ],
    "aliases": [
     "PLC Error 0x290C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x2A0C",
    "name": "An unknown message was received when an acknowledge (ACK or NAK) was required",
    "causes": [
     "An unknown message was received when an acknowledge (ACK or NAK) was required."
    ],
    "aliases": [
     "PLC Error 0x2A0C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x2B0C",
    "name": "Sequence Error",
    "causes": [
     "An unexpected SNP message type was received."
    ],
    "aliases": [
     "PLC Error 0x2B0C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x2C0C",
    "name": "Received SNP message contains bad next message length value",
    "causes": [
     "Received SNP message contains bad next message length value."
    ],
    "aliases": [
     "PLC Error 0x2C0C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x2D0C",
    "name": "Acknowledge timeout",
    "causes": [
     "An acknowledge (ACK or NAK) was not received within the configured T2 time interval. A slave device may generate this error if the master device has aborted after maximum response NAKs and does not NAK the next response retry."
    ],
    "aliases": [
     "PLC Error 0x2D0C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x2E0C",
    "name": "Response timeout",
    "causes": [
     "The SNP Master did not receive an SNP Response message within the configured T5’ time interval."
    ],
    "aliases": [
     "PLC Error 0x2E0C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x2F0C",
    "name": "Buffer message timeout",
    "causes": [
     "An expected Text Buffer or Connection Data message was not received within the configured T5’’ time interval."
    ],
    "aliases": [
     "PLC Error 0x2F0C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x300C",
    "name": "Serial output timeout",
    "causes": [
     "The CMM module was unable to transmit a Break, an SNP message, or SNP acknowledge (ACK or NAK) from the serial port. (May be due to missing CTS signal when the CMM module is configured to use hardware flow control.)"
    ],
    "aliases": [
     "PLC Error 0x300C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x310C",
    "name": "SNP slave did not receive a response from the Service Request Processor in the PLC CPU",
    "causes": [
     "SNP slave did not receive a response from the Service Request Processor in the PLC CPU."
    ],
    "aliases": [
     "PLC Error 0x310C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x320C",
    "name": "COMMREQ timeout",
    "causes": [
     "The COMMREQ did not complete within the configured time interval."
    ],
    "aliases": [
     "PLC Error 0x320C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x330C",
    "name": "An SNP Request or Response was aborted prior to completion due to reception of a Break",
    "causes": [
     "An SNP Request or Response was aborted prior to completion due to reception of a Break."
    ],
    "aliases": [
     "PLC Error 0x330C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x340C",
    "name": "PLC backplane communications error",
    "causes": [
     "PLC backplane communications error"
    ],
    "aliases": [
     "PLC Error 0x340C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x350C",
    "name": "Invalid Piggyback Status data memory type or address",
    "causes": [
     "Communications have not been established."
    ],
    "aliases": [
     "PLC Error 0x350C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x360C",
    "name": "Invalid SNP Slave SNP ID",
    "causes": [
     "Must be a 0-7 ASCII characters, plus a terminating null character (00h). The Null SNP ID (eight bytes of 00h) may be used to specify any single slave device."
    ],
    "aliases": [
     "PLC Error 0x360C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x370C",
    "name": "The SNP master has received a response message containing an unexpected data length",
    "causes": [
     "Usually indicates a problem with the remote SNP slave device. May occur when Series 90-70 commands (Task Memory or Program Block Memory Read/Write) are issued to a Series 90-30 slave device."
    ],
    "aliases": [
     "PLC Error 0x370C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x380C",
    "name": "Response code in received SNP-X response message does not match expected value",
    "causes": [
     "(Response code must equal the request code +80h.)"
    ],
    "aliases": [
     "PLC Error 0x380C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x390C",
    "name": "SNP-X Response message exceeds maximum data size (decimal 1000 bytes)",
    "causes": [
     "Data in the Response is ignored."
    ],
    "aliases": [
     "PLC Error 0x390C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x400C",
    "name": "A parity error has occurred on an X-Attach Response message when establishing a new…",
    "causes": [
     "A parity error has occurred on an X-Attach Response message when establishing a new SNP-X communication session. Communications have not been established."
    ],
    "aliases": [
     "PLC Error 0x400C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x400D",
    "name": "The requested service is not supported by the SNP slave",
    "causes": [
     "The requested service is not supported by the SNP slave."
    ],
    "aliases": [
     "PLC Error 0x400D"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x400F",
    "name": "Serial output timeout",
    "causes": [
     "The slave was unable to transmit an SNP-X message from the serial port. (May be due to missing CTS signal when the CMM module is configured to use hardware flow control.)"
    ],
    "aliases": [
     "PLC Error 0x400F"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x410C",
    "name": "A framing or overrun error has occurred on an X-Attach Response message when…",
    "causes": [
     "A framing or overrun error has occurred on an X-Attach Response message when establishing a new SNP-X communication session. Communications have not been established."
    ],
    "aliases": [
     "PLC Error 0x410C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x410D",
    "name": "SNP slave on CMM module requires PLC CPU privilege level 2 to operate",
    "causes": [
     "The SNP slave has rejected a request to change to a higher or lower privilege level."
    ],
    "aliases": [
     "PLC Error 0x410D"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x410F",
    "name": "An SNP-X request was aborted prior to completion due to reception of a Break",
    "causes": [
     "An SNP-X request was aborted prior to completion due to reception of a Break."
    ],
    "aliases": [
     "PLC Error 0x410F"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x420C",
    "name": "A BCC (Block Check Code) error has occurred on an X-Attach Response message when…",
    "causes": [
     "A BCC (Block Check Code) error has occurred on an X-Attach Response message when establishing a new SNP-X communication session. Communications have not been established."
    ],
    "aliases": [
     "PLC Error 0x420C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x420D",
    "name": "SNP Request or Response message exceeds maximum data length of the CMM module",
    "causes": [
     "(Total data length for Mailbox and all following Buffer messages is 2048 bytes.) The master must use a smaller data length. Use multiple requests if total data length exceeds the maximum value."
    ],
    "aliases": [
     "PLC Error 0x420D"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x420F",
    "name": "An X-Buffer message was received containing greater than 1000 bytes of data",
    "causes": [
     "The data is ignored."
    ],
    "aliases": [
     "PLC Error 0x420F"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x430C",
    "name": "An invalid message type was received when an X-Attach Response was required when…",
    "causes": [
     "An invalid message type was received when an X-Attach Response was required when establishing a new SNP-X communication session. Communications have not been established."
    ],
    "aliases": [
     "PLC Error 0x430C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x430D",
    "name": "Improper Write Datagram message format",
    "causes": [
     "Series 90-70 slave devices use a different format for this message than Series 90-30 or Series 90-20 slave devices. The master must use the proper message format for this SNP slave device. (The SNP master in the CMMmodule sends this message as part of the Establish Datagram COMMREQ command. The datagram has been partially established, but is not usable; the datagram should be cancelled by using the Datagram ID returned by the COMMREQ.)"
    ],
    "aliases": [
     "PLC Error 0x430D"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x430F",
    "name": "The SNP-X slave did not receive a response from the Service Request Processor in the…",
    "causes": [
     "The SNP-X slave did not receive a response from the Service Request Processor in the PLC CPU."
    ],
    "aliases": [
     "PLC Error 0x430F"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x440C",
    "name": "An invalid next message type value was detected in an X-Attach Response message when…",
    "causes": [
     "An invalid next message type value was detected in an X-Attach Response message when establishing a new SNP-X communication session. Communications have not been established."
    ],
    "aliases": [
     "PLC Error 0x440C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x440D",
    "name": "A datagram error occurred in a Series 90-70 slave device (dual-port error)",
    "causes": [
     "A datagram error occurred in a Series 90-70 slave device (dual-port error)."
    ],
    "aliases": [
     "PLC Error 0x440D"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x440F",
    "name": "PLC backplane communications error",
    "causes": [
     "PLC backplane communications error."
    ],
    "aliases": [
     "PLC Error 0x440F"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x450C",
    "name": "An invalid response code was detected in an X-Attach Response message when…",
    "causes": [
     "An invalid response code was detected in an X-Attach Response message when establishing a new SNP-X communication session. Communications have not been established."
    ],
    "aliases": [
     "PLC Error 0x450C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x460C",
    "name": "An expected X-Attach Response message was not received within the response timeout…",
    "causes": [
     "An expected X-Attach Response message was not received within the response timeout interval when establishing a new SNP-X communication session. The master has retried the X-Attach message twice without receiving a response. Communications have not been established."
    ],
    "aliases": [
     "PLC Error 0x460C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x500C",
    "name": "A parity error has occurred on an X-Attach Response message when re-establishing an…",
    "causes": [
     "A parity error has occurred on an X-Attach Response message when re-establishing an existing SNP-X communication session. Communications have not been established."
    ],
    "aliases": [
     "PLC Error 0x500C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x500F",
    "name": "A parity error has occurred in a received X-Attach message",
    "causes": [
     "A parity error has occurred in a received X-Attach message."
    ],
    "aliases": [
     "PLC Error 0x500F"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x510C",
    "name": "A framing or overrun error has occurred on an X-Attach Response message when…",
    "causes": [
     "A framing or overrun error has occurred on an X-Attach Response message when re-establishing an existing SNP-X communication session. Communications have not been established."
    ],
    "aliases": [
     "PLC Error 0x510C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x510F",
    "name": "A framing or overrun error has occurred in a received X-Attach message",
    "causes": [
     "A framing or overrun error has occurred in a received X-Attach message."
    ],
    "aliases": [
     "PLC Error 0x510F"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x520C",
    "name": "A BCC (Block Check Code) error has occurred on an X-Attach Response message when…",
    "causes": [
     "A BCC (Block Check Code) error has occurred on an X-Attach Response message when re-establishing an existing SNP-X communication session. Communications have not been established."
    ],
    "aliases": [
     "PLC Error 0x520C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x520F",
    "name": "A BCC (Block Check Code) error has occurred in a received X-Attach message",
    "causes": [
     "A BCC (Block Check Code) error has occurred in a received X-Attach message."
    ],
    "aliases": [
     "PLC Error 0x520F"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x530C",
    "name": "An invalid message type was received when an X-Attach Response was required when…",
    "causes": [
     "An invalid message type was received when an X-Attach Response was required when re-establishing an existing SNP-X communication session. Communications have not been established."
    ],
    "aliases": [
     "PLC Error 0x530C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x530F",
    "name": "An invalid Message Type was received when an X-Attach message was required",
    "causes": [
     "(For an X-Attach message, the message type must be 58h = ’T’.)"
    ],
    "aliases": [
     "PLC Error 0x530F"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x540C",
    "name": "An invalid Next Message Type value was detected in an X-Attach Response message when…",
    "causes": [
     "An invalid Next Message Type value was detected in an X-Attach Response message when re-establishing an existing SNP-X communication session. Communications have not been established."
    ],
    "aliases": [
     "PLC Error 0x540C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x540F",
    "name": "An invalid Next Message Type value was detected in a received X-Attach message",
    "causes": [
     "(For an X-Attach message, the Next Message Length must be zero.)"
    ],
    "aliases": [
     "PLC Error 0x540F"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x550C",
    "name": "An invalid response code was detected in an X-Attach Response message when…",
    "causes": [
     "An invalid response code was detected in an X-Attach Response message when re-establishing an existing SNP-X communication session. Communications have not been established."
    ],
    "aliases": [
     "PLC Error 0x550C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x550F",
    "name": "An invalid request code was detected in a received X-Attach message",
    "causes": [
     "An invalid request code was detected in a received X-Attach message."
    ],
    "aliases": [
     "PLC Error 0x550F"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x560C",
    "name": "An expected X-Attach Response message was not received within the response timeout…",
    "causes": [
     "An expected X-Attach Response message was not received within the response timeout interval when re-establishing an existing SNP-X communication session. The master has retried the X-Attach message twice without receiving a response. Communications have not been established."
    ],
    "aliases": [
     "PLC Error 0x560C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x600C",
    "name": "A parity error has occurred on an X-Response message",
    "causes": [
     "A parity error has occurred on an X-Response message."
    ],
    "aliases": [
     "PLC Error 0x600C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x600F",
    "name": "A parity error has occurred in a received X-Request message",
    "causes": [
     "A parity error has occurred in a received X-Request message."
    ],
    "aliases": [
     "PLC Error 0x600F"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x610C",
    "name": "A framing or overrun error has occurred on an X-Response message",
    "causes": [
     "A framing or overrun error has occurred on an X-Response message."
    ],
    "aliases": [
     "PLC Error 0x610C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x610F",
    "name": "A framing or overrun error has occurred in a received X-Request message",
    "causes": [
     "A framing or overrun error has occurred in a received X-Request message."
    ],
    "aliases": [
     "PLC Error 0x610F"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x620C",
    "name": "A BCC (Block Check Code) error has occurred on an X-Response message",
    "causes": [
     "A BCC (Block Check Code) error has occurred on an X-Response message."
    ],
    "aliases": [
     "PLC Error 0x620C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x620F",
    "name": "A BCC (Block Check Code) error has occurred in a received X-Request message",
    "causes": [
     "A BCC (Block Check Code) error has occurred in a received X-Request message."
    ],
    "aliases": [
     "PLC Error 0x620F"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x630C",
    "name": "An invalid message type was received when an X-Response message was required",
    "causes": [
     "An invalid message type was received when an X-Response message was required."
    ],
    "aliases": [
     "PLC Error 0x630C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x640C",
    "name": "An invalid next message type value was detected in an X-Response message",
    "causes": [
     "An invalid next message type value was detected in an X-Response message."
    ],
    "aliases": [
     "PLC Error 0x640C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x650C",
    "name": "An invalid response code was detected in an X-Response message",
    "causes": [
     "An invalid response code was detected in an X-Response message."
    ],
    "aliases": [
     "PLC Error 0x650C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x660C",
    "name": "An expected X-Response message was not received within the response time",
    "causes": [
     "An expected X-Response message was not received within the response time."
    ],
    "aliases": [
     "PLC Error 0x660C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x700C",
    "name": "A parity error has occurred on an Intermediate Response message",
    "causes": [
     "A parity error has occurred on an Intermediate Response message."
    ],
    "aliases": [
     "PLC Error 0x700C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x700F",
    "name": "A parity error has occurred in a received X-Buffer message",
    "causes": [
     "A parity error has occurred in a received X-Buffer message."
    ],
    "aliases": [
     "PLC Error 0x700F"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x710C",
    "name": "A framing or overrun error has occurred on an Intermediate Response message",
    "causes": [
     "A framing or overrun error has occurred on an Intermediate Response message."
    ],
    "aliases": [
     "PLC Error 0x710C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x710F",
    "name": "A framing or overrun error has occurred in a received X-Buffer message",
    "causes": [
     "A framing or overrun error has occurred in a received X-Buffer message."
    ],
    "aliases": [
     "PLC Error 0x710F"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x720C",
    "name": "A BCC (Block Check Code) error has occurred on an Intermediate Response message",
    "causes": [
     "A BCC (Block Check Code) error has occurred on an Intermediate Response message."
    ],
    "aliases": [
     "PLC Error 0x720C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x720F",
    "name": "A BCC(Block Check Code) error has occurred in a received X-Buffer message",
    "causes": [
     "A BCC(Block Check Code) error has occurred in a received X-Buffer message."
    ],
    "aliases": [
     "PLC Error 0x720F"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x730C",
    "name": "An invalid message type was received when an Intermediate Response message was required",
    "causes": [
     "An invalid message type was received when an Intermediate Response message was required."
    ],
    "aliases": [
     "PLC Error 0x730C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x730F",
    "name": "An expected X-Buffer message was not received",
    "causes": [
     "An expected X-Buffer message was not received."
    ],
    "aliases": [
     "PLC Error 0x730F"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x740C",
    "name": "An invalid next message type value was detected in an Intermediate Response message",
    "causes": [
     "An invalid next message type value was detected in an Intermediate Response message."
    ],
    "aliases": [
     "PLC Error 0x740C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x750C",
    "name": "An invalid response code was detected in an Intermediate Response message",
    "causes": [
     "An invalid response code was detected in an Intermediate Response message."
    ],
    "aliases": [
     "PLC Error 0x750C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x760C",
    "name": "An expected Intermediate Response message was not received within the response timeout…",
    "causes": [
     "An expected Intermediate Response message was not received within the response timeout interval."
    ],
    "aliases": [
     "PLC Error 0x760C"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x8D0A",
    "name": "Bad DOS Version",
    "causes": [
     "Must have DOS 2.0, or later, to support the SNP DOS Driver."
    ],
    "aliases": [
     "PLC Error 0x8D0A"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x8E0A",
    "name": "PC Serial port configured for SNP Master driver is not open",
    "causes": [
     "no communication can take place."
    ],
    "aliases": [
     "PLC Error 0x8E0A"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x8F0A",
    "name": "Out–of–Sequence SNP message",
    "causes": [
     "SNP message type received was not the type expected."
    ],
    "aliases": [
     "PLC Error 0x8F0A"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x900A",
    "name": "Bad SNP BCC encountered",
    "causes": [
     "Transmission was aborted after maximum retries due to a bad Block Check Code."
    ],
    "aliases": [
     "PLC Error 0x900A"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x910A",
    "name": "Bad SNP communication",
    "causes": [
     "Transmission was aborted after maximum retries due to serial errors (that is, parity, overrun, or framing errors)."
    ],
    "aliases": [
     "PLC Error 0x910A"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0x920A",
    "name": "No SNP communication",
    "causes": [
     "Either communication has been lost or a communication session has not been established."
    ],
    "aliases": [
     "PLC Error 0x920A"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xC105",
    "name": "Invalid block state transition",
    "causes": [
     "Invalid block state transition."
    ],
    "aliases": [
     "PLC Error 0xC105"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xC205",
    "name": "The OEM key is NULL (inactive)",
    "causes": [
     "The OEM key is NULL (inactive)."
    ],
    "aliases": [
     "PLC Error 0xC205"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xC305",
    "name": "Text length does not match traffic type",
    "causes": [
     "Text length does not match traffic type."
    ],
    "aliases": [
     "PLC Error 0xC305"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xC405",
    "name": "Verify with FA Card or EEPROM failed",
    "causes": [
     "Verify with FA Card or EEPROM failed."
    ],
    "aliases": [
     "PLC Error 0xC405"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xC505",
    "name": "No task–level Rack/Slot configuration to read or delete",
    "causes": [
     "No task–level Rack/Slot configuration to read or delete."
    ],
    "aliases": [
     "PLC Error 0xC505"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xC605",
    "name": "Control Program (CP) tasks exist but requestor not logged into main CP",
    "causes": [
     "Control Program (CP) tasks exist but requestor not logged into main CP."
    ],
    "aliases": [
     "PLC Error 0xC605"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xC705",
    "name": "Passwords are set to inactive and cannot be enabled or disabled",
    "causes": [
     "Passwords are set to inactive and cannot be enabled or disabled."
    ],
    "aliases": [
     "PLC Error 0xC705"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xC805",
    "name": "Password(s) already enabled and can not be forced inactive",
    "causes": [
     "Password(s) already enabled and can not be forced inactive."
    ],
    "aliases": [
     "PLC Error 0xC805"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xC905",
    "name": "Login using non–zero buffer size required for block commands",
    "causes": [
     "Login using non–zero buffer size required for block commands."
    ],
    "aliases": [
     "PLC Error 0xC905"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xCA05",
    "name": "Device is write–protected",
    "causes": [
     "Device is write–protected."
    ],
    "aliases": [
     "PLC Error 0xCA05"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xCB05",
    "name": "A comm or write verify error occurred during save or restore",
    "causes": [
     "A comm or write verify error occurred during save or restore."
    ],
    "aliases": [
     "PLC Error 0xCB05"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xCC05",
    "name": "Data stored on device has been corrupted and is no longer reliable",
    "causes": [
     "Data stored on device has been corrupted and is no longer reliable."
    ],
    "aliases": [
     "PLC Error 0xCC05"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xCD05",
    "name": "Attempt was made to read a device but no data has been stored on it",
    "causes": [
     "Attempt was made to read a device but no data has been stored on it."
    ],
    "aliases": [
     "PLC Error 0xCD05"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xCE05",
    "name": "Specified device has insufficient memory to handle request",
    "causes": [
     "Specified device has insufficient memory to handle request."
    ],
    "aliases": [
     "PLC Error 0xCE05"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xCF05",
    "name": "Specified device is not available in the system (not present)",
    "causes": [
     "Specified device is not available in the system (not present)."
    ],
    "aliases": [
     "PLC Error 0xCF05"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xD005",
    "name": "One or more PLC modules configured have unsupported revision",
    "causes": [
     "One or more PLC modules configured have unsupported revision."
    ],
    "aliases": [
     "PLC Error 0xD005"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xD105",
    "name": "Packet size or total program size does not match input",
    "causes": [
     "Packet size or total program size does not match input."
    ],
    "aliases": [
     "PLC Error 0xD105"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xD205",
    "name": "Invalid write mode parameter",
    "causes": [
     "Invalid write mode parameter."
    ],
    "aliases": [
     "PLC Error 0xD205"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xD305",
    "name": "User Program Module (UPM) read or write exceeded block end",
    "causes": [
     "User Program Module (UPM) read or write exceeded block end."
    ],
    "aliases": [
     "PLC Error 0xD305"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xD405",
    "name": "Mismatch of configuration checksum",
    "causes": [
     "Mismatch of configuration checksum."
    ],
    "aliases": [
     "PLC Error 0xD405"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xD505",
    "name": "Invalid block name specified in datagram",
    "causes": [
     "Invalid block name specified in datagram."
    ],
    "aliases": [
     "PLC Error 0xD505"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xD605",
    "name": "Total datagram connection memory exceeded",
    "causes": [
     "Total datagram connection memory exceeded."
    ],
    "aliases": [
     "PLC Error 0xD605"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xD705",
    "name": "Invalid datagram type specified",
    "causes": [
     "Invalid datagram type specified."
    ],
    "aliases": [
     "PLC Error 0xD705"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xD805",
    "name": "Point length not allowed",
    "causes": [
     "Point length not allowed."
    ],
    "aliases": [
     "PLC Error 0xD805"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xD905",
    "name": "Transfer type invalid for this Memory Type selector",
    "causes": [
     "Transfer type invalid for this Memory Type selector."
    ],
    "aliases": [
     "PLC Error 0xD905"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xDA05",
    "name": "Null pointer to data in Memory Type selector",
    "causes": [
     "Null pointer to data in Memory Type selector."
    ],
    "aliases": [
     "PLC Error 0xDA05"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xDB05",
    "name": "Invalid Memory Type selector in datagram",
    "causes": [
     "Invalid Memory Type selector in datagram."
    ],
    "aliases": [
     "PLC Error 0xDB05"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xDC05",
    "name": "Unable to find connection address",
    "causes": [
     "Unable to find connection address."
    ],
    "aliases": [
     "PLC Error 0xDC05"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xDD05",
    "name": "Unable to locate given datagram connection ID",
    "causes": [
     "Unable to locate given datagram connection ID."
    ],
    "aliases": [
     "PLC Error 0xDD05"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xDE05",
    "name": "Size of datagram connection invalid",
    "causes": [
     "Size of datagram connection invalid."
    ],
    "aliases": [
     "PLC Error 0xDE05"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xDF05",
    "name": "Invalid datagram connection address",
    "causes": [
     "Invalid datagram connection address."
    ],
    "aliases": [
     "PLC Error 0xDF05"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xE005",
    "name": "Service in process cannot login",
    "causes": [
     "Service in process cannot login."
    ],
    "aliases": [
     "PLC Error 0xE005"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xE105",
    "name": "No I/O configuration to read or delete",
    "causes": [
     "No I/O configuration to read or delete."
    ],
    "aliases": [
     "PLC Error 0xE105"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xE205",
    "name": "IOS could not delete configuration, or bad type",
    "causes": [
     "IOS could not delete configuration, or bad type."
    ],
    "aliases": [
     "PLC Error 0xE205"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xE305",
    "name": "CPU revision number does not match",
    "causes": [
     "CPU revision number does not match."
    ],
    "aliases": [
     "PLC Error 0xE305"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xE405",
    "name": "Memory Type for this selector does not exist",
    "causes": [
     "Memory Type for this selector does not exist."
    ],
    "aliases": [
     "PLC Error 0xE405"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xE505",
    "name": "DOS file area not formatted",
    "causes": [
     "DOS file area not formatted."
    ],
    "aliases": [
     "PLC Error 0xE505"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xE605",
    "name": "CPU model number does not match",
    "causes": [
     "CPU model number does not match."
    ],
    "aliases": [
     "PLC Error 0xE605"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xE705",
    "name": "Configuration is not valid",
    "causes": [
     "Configuration is not valid."
    ],
    "aliases": [
     "PLC Error 0xE705"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xE805",
    "name": "No user memory is available to allocate",
    "causes": [
     "No user memory is available to allocate."
    ],
    "aliases": [
     "PLC Error 0xE805"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xE905",
    "name": "Memory Type selector not valid in context",
    "causes": [
     "Memory Type selector not valid in context."
    ],
    "aliases": [
     "PLC Error 0xE905"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xEA05",
    "name": "Not logged in to process service request",
    "causes": [
     "Not logged in to process service request."
    ],
    "aliases": [
     "PLC Error 0xEA05"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xEB05",
    "name": "Task unable to be deleted",
    "causes": [
     "Task unable to be deleted."
    ],
    "aliases": [
     "PLC Error 0xEB05"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xEC05",
    "name": "Task unable to be created",
    "causes": [
     "Task unable to be created."
    ],
    "aliases": [
     "PLC Error 0xEC05"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xED05",
    "name": "VME bus error encountered",
    "causes": [
     "VME bus error encountered."
    ],
    "aliases": [
     "PLC Error 0xED05"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xEE05",
    "name": "Could not return block sizes",
    "causes": [
     "Could not return block sizes."
    ],
    "aliases": [
     "PLC Error 0xEE05"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xEF05",
    "name": "Programmer is already attached",
    "causes": [
     "Programmer is already attached."
    ],
    "aliases": [
     "PLC Error 0xEF05"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xF005",
    "name": "Request only valid in stop mode",
    "causes": [
     "Request only valid in stop mode."
    ],
    "aliases": [
     "PLC Error 0xF005"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xF105",
    "name": "Request only valid from programmer",
    "causes": [
     "Request only valid from programmer."
    ],
    "aliases": [
     "PLC Error 0xF105"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xF205",
    "name": "Invalid program cannot log in",
    "causes": [
     "Invalid program cannot log in."
    ],
    "aliases": [
     "PLC Error 0xF205"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xF305",
    "name": "I/O configuration mismatch",
    "causes": [
     "I/O configuration mismatch."
    ],
    "aliases": [
     "PLC Error 0xF305"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xF405",
    "name": "Invalid input parameter in request",
    "causes": [
     "Invalid input parameter in request."
    ],
    "aliases": [
     "PLC Error 0xF405"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xF505",
    "name": "Invalid password",
    "causes": [
     "Invalid password."
    ],
    "aliases": [
     "PLC Error 0xF505"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xF605",
    "name": "Invalid sweep state to set",
    "causes": [
     "Invalid sweep state to set."
    ],
    "aliases": [
     "PLC Error 0xF605"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xF705",
    "name": "Required to log in to a task for service",
    "causes": [
     "Required to log in to a task for service."
    ],
    "aliases": [
     "PLC Error 0xF705"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xF805",
    "name": "Invalid Task Name referenced",
    "causes": [
     "Invalid Task Name referenced."
    ],
    "aliases": [
     "PLC Error 0xF805"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xF905",
    "name": "Task address out of range",
    "causes": [
     "Task address out of range."
    ],
    "aliases": [
     "PLC Error 0xF905"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xFA05",
    "name": "Cannot replace I/O module",
    "causes": [
     "Cannot replace I/O module."
    ],
    "aliases": [
     "PLC Error 0xFA05"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xFB05",
    "name": "Cannot clear I/O configuration",
    "causes": [
     "Cannot clear I/O configuration."
    ],
    "aliases": [
     "PLC Error 0xFB05"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xFC05",
    "name": "I/O configuration is invalid",
    "causes": [
     "I/O configuration is invalid."
    ],
    "aliases": [
     "PLC Error 0xFC05"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xFD05",
    "name": "Unable to perform auto configuration",
    "causes": [
     "Unable to perform auto configuration."
    ],
    "aliases": [
     "PLC Error 0xFD05"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xFE05",
    "name": "No privilege for attempted operation",
    "causes": [
     "No privilege for attempted operation."
    ],
    "aliases": [
     "PLC Error 0xFE05"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   },
   {
    "code": "0xFF05",
    "name": "Service Request Error has been aborted",
    "causes": [
     "Service Request Error has been aborted."
    ],
    "aliases": [
     "PLC Error 0xFF05"
    ],
    "check": [
     "Check SNP ID, baud rate, parity and timeouts on both ends",
     "Check the serial cable, CTS / RTS wiring and earthing",
     "Check the PLC memory type and address the HMI or COMMREQ is using"
    ]
   }
  ]
 },
 {
  "slug": "mitsubishi-q",
  "brand": "Mitsubishi Q / QnA communication errors",
  "short": "Mitsubishi Q",
  "kind": "comm",
  "series": "MELSEC Q, QnA series (serial / MC protocol)",
  "intro": "Mitsubishi Q and QnA CPUs return 4000-range error codes when a communication request (e.g. from an HMI) cannot be carried out.",
  "codes": [
   {
    "code": "0x4000",
    "name": "Serial communications checksum error",
    "causes": [
     "Check cable and grounding."
    ],
    "aliases": [
     "4000"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4001",
    "name": "Unsupported request sent to PLC",
    "causes": [
     "Unsupported request sent to PLC."
    ],
    "aliases": [
     "4001"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4002",
    "name": "Unsupported request sent to PLC",
    "causes": [
     "Unsupported request sent to PLC."
    ],
    "aliases": [
     "4002"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4003",
    "name": "Global request sent to PLC that cannot be executed",
    "causes": [
     "Global request sent to PLC that cannot be executed."
    ],
    "aliases": [
     "4003"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4004",
    "name": "System protect switch is on and request was sent that cannot be executed",
    "causes": [
     "Also PLC, may still be booting up."
    ],
    "aliases": [
     "4004"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4005",
    "name": "Packet sent is too large according to size request in header",
    "causes": [
     "Packet sent is too large according to size request in header."
    ],
    "aliases": [
     "4005"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4006",
    "name": "Serial communications could not be initialized",
    "causes": [
     "Serial communications could not be initialized."
    ],
    "aliases": [
     "4006"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4008",
    "name": "CPU busy or buffer full",
    "causes": [
     "CPU busy or buffer full."
    ],
    "aliases": [
     "4008"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4010",
    "name": "Request cannot be serviced while CPU is running",
    "causes": [
     "CPU must be stopped."
    ],
    "aliases": [
     "4010"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4013",
    "name": "Request cannot be serviced while CPU is running",
    "causes": [
     "CPU must be stopped."
    ],
    "aliases": [
     "4013"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4021",
    "name": "Drive memory does not exist",
    "causes": [
     "Drive memory does not exist."
    ],
    "aliases": [
     "4021"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4022",
    "name": "File (ZR memory) does not exist",
    "causes": [
     "File (ZR memory) does not exist."
    ],
    "aliases": [
     "4022"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4023",
    "name": "File (ZR memory) name and File (ZR memory) number do not match",
    "causes": [
     "File (ZR memory) name and File (ZR memory) number do not match."
    ],
    "aliases": [
     "4023"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4024",
    "name": "File (ZR memory) inaccessible by user",
    "causes": [
     "File (ZR memory) inaccessible by user."
    ],
    "aliases": [
     "4024"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4025",
    "name": "File (ZR memory) is locked by another device",
    "causes": [
     "File (ZR memory) is locked by another device."
    ],
    "aliases": [
     "4025"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4026",
    "name": "File (ZR memory) password required",
    "causes": [
     "File (ZR memory) password required."
    ],
    "aliases": [
     "4026"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4027",
    "name": "Specified range is out of File (ZR memory) range",
    "causes": [
     "Specified range is out of File (ZR memory) range."
    ],
    "aliases": [
     "4027"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4028",
    "name": "File (ZR memory) already exist",
    "causes": [
     "File (ZR memory) already exist."
    ],
    "aliases": [
     "4028"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4029",
    "name": "Specified File (ZR memory) capacity cannot be retrieved",
    "causes": [
     "Specified File (ZR memory) capacity cannot be retrieved."
    ],
    "aliases": [
     "4029"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x402A",
    "name": "Specified File (ZR memory) is abnormal",
    "causes": [
     "Specified File (ZR memory) is abnormal."
    ],
    "aliases": [
     "402A"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x402B",
    "name": "The requested data cannot be executed in the specified drive memory",
    "causes": [
     "The requested data cannot be executed in the specified drive memory."
    ],
    "aliases": [
     "402B"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x402C",
    "name": "The requested operation cannot be executed presently",
    "causes": [
     "The requested operation cannot be executed presently."
    ],
    "aliases": [
     "402C"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4030",
    "name": "The specified data type does not exist",
    "causes": [
     "Check the CPUs allowable data types."
    ],
    "aliases": [
     "4030"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4031",
    "name": "The specified address is out of range",
    "causes": [
     "The data type requested may need to be expanded in GX developer. The CPU may not allow this data type."
    ],
    "aliases": [
     "4031"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4032",
    "name": "Address qualification is incorrect",
    "causes": [
     "Address qualification is incorrect."
    ],
    "aliases": [
     "4032"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4033",
    "name": "Cannot write to system area",
    "causes": [
     "Cannot write to system area."
    ],
    "aliases": [
     "4033"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4034",
    "name": "Request cannot be executed because completion address for an instruction cannot be…",
    "causes": [
     "Request cannot be executed because completion address for an instruction cannot be turned on."
    ],
    "aliases": [
     "4034"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4040",
    "name": "Module doesn’t support request",
    "causes": [
     "Module doesn’t support request."
    ],
    "aliases": [
     "4040"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4041",
    "name": "Request is out of module’s range",
    "causes": [
     "Request is out of module’s range."
    ],
    "aliases": [
     "4041"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4042",
    "name": "Module cannot be accessed",
    "causes": [
     "Module cannot be accessed."
    ],
    "aliases": [
     "4042"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4043",
    "name": "Address for specified module is incorrect",
    "causes": [
     "Address for specified module is incorrect."
    ],
    "aliases": [
     "4043"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4044",
    "name": "Hardware problem exist for specified module",
    "causes": [
     "Hardware problem exist for specified module."
    ],
    "aliases": [
     "4044"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4050",
    "name": "Request cannot be executed because memory card protect switch is on",
    "causes": [
     "Request cannot be executed because memory card protect switch is on."
    ],
    "aliases": [
     "4050"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4051",
    "name": "Specified memory cannot be accessed",
    "causes": [
     "Specified memory cannot be accessed."
    ],
    "aliases": [
     "4051"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4052",
    "name": "Specified memory attribute is read only and cannot be written to",
    "causes": [
     "Specified memory attribute is read only and cannot be written to."
    ],
    "aliases": [
     "4052"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4053",
    "name": "Error occurred when writing to specified memory location",
    "causes": [
     "Error occurred when writing to specified memory location."
    ],
    "aliases": [
     "4053"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4080",
    "name": "Request data error",
    "causes": [
     "Check cabling and electrical noise."
    ],
    "aliases": [
     "4080"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4082",
    "name": "Specified request is already being executed",
    "causes": [
     "Specified request is already being executed."
    ],
    "aliases": [
     "4082"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x408B",
    "name": "The remote request cannot be performed",
    "causes": [
     "The remote request cannot be performed."
    ],
    "aliases": [
     "408B"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x40A0",
    "name": "A block number out of range was specified",
    "causes": [
     "A block number out of range was specified."
    ],
    "aliases": [
     "40A0"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x40A1",
    "name": "The number of blocks requested exceeds the range of the PLC",
    "causes": [
     "The number of blocks requested exceeds the range of the PLC."
    ],
    "aliases": [
     "40A1"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x40A2",
    "name": "A step number was specified out of range",
    "causes": [
     "A step number was specified out of range."
    ],
    "aliases": [
     "40A2"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x40A3",
    "name": "Step range limit exceeded",
    "causes": [
     "Step range limit exceeded."
    ],
    "aliases": [
     "40A3"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x40A4",
    "name": "Specified sequence step number is out of range",
    "causes": [
     "Specified sequence step number is out of range."
    ],
    "aliases": [
     "40A4"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x40A5",
    "name": "Specified SFC device is out of range",
    "causes": [
     "Specified SFC device is out of range."
    ],
    "aliases": [
     "40A5"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x40A6",
    "name": "Block specification and step specification are incorrect",
    "causes": [
     "Block specification and step specification are incorrect."
    ],
    "aliases": [
     "40A6"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4100",
    "name": "CPU module hardware fault",
    "causes": [
     "CPU module hardware fault."
    ],
    "aliases": [
     "4100"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4101",
    "name": "Serial communication connection incorrect",
    "causes": [
     "Serial communication connection incorrect."
    ],
    "aliases": [
     "4101"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4105",
    "name": "CPU module internal memory fault",
    "causes": [
     "Bad CPU."
    ],
    "aliases": [
     "4105"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4106",
    "name": "CPU is in initialization",
    "causes": [
     "Wait until CPU is booted up."
    ],
    "aliases": [
     "4106"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4107",
    "name": "Specified function not supported by this CPU",
    "causes": [
     "Check memory types for that CPU."
    ],
    "aliases": [
     "4107"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4110",
    "name": "Specified function not supported because CPU is in Stop",
    "causes": [
     "Put CPU in Run."
    ],
    "aliases": [
     "4110"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4111",
    "name": "System is not up yet",
    "causes": [
     "Wait until system is up before performing request."
    ],
    "aliases": [
     "4111"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4A01",
    "name": "The network number specified does not exist",
    "causes": [
     "Routing not supported in C-more."
    ],
    "aliases": [
     "4A01"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   },
   {
    "code": "0x4A02",
    "name": "Station number specified does not exist",
    "causes": [
     "Routing not supported in C-more."
    ],
    "aliases": [
     "4A02"
    ],
    "check": [
     "Check the CPU is in the right mode (some requests need STOP) and the system protect switch is off",
     "Check device / file (ZR) names and ranges in the HMI tags",
     "Check the serial cable, grounding and electrical noise"
    ]
   }
  ]
 },
 {
  "slug": "omron-hostlink",
  "brand": "Omron Host Link end codes",
  "short": "Omron Host Link",
  "kind": "comm",
  "series": "Omron C-series, CPM, CQM1, CJ / CS (Host Link)",
  "intro": "Omron PLCs return a 2-digit end code on Host Link when a command cannot be carried out.",
  "codes": [
   {
    "code": "0x01",
    "name": "Not executable in RUN mode",
    "causes": [
     "Not executable in RUN mode."
    ],
    "aliases": [
     "end code 01"
    ],
    "check": [
     "Check the PLC mode (RUN / MONITOR / PROGRAM) allows the command",
     "Check address ranges and data length in the HMI tags",
     "Check baud rate, parity, unit number and cable"
    ]
   },
   {
    "code": "0x02",
    "name": "Not executable in MONITOR mode",
    "causes": [
     "Not executable in MONITOR mode."
    ],
    "aliases": [
     "end code 02"
    ],
    "check": [
     "Check the PLC mode (RUN / MONITOR / PROGRAM) allows the command",
     "Check address ranges and data length in the HMI tags",
     "Check baud rate, parity, unit number and cable"
    ]
   },
   {
    "code": "0x03",
    "name": "Not executable with PROM mounted",
    "causes": [
     "Not executable with PROM mounted."
    ],
    "aliases": [
     "end code 03"
    ],
    "check": [
     "Check the PLC mode (RUN / MONITOR / PROGRAM) allows the command",
     "Check address ranges and data length in the HMI tags",
     "Check baud rate, parity, unit number and cable"
    ]
   },
   {
    "code": "0x04",
    "name": "Address over (data overflow)",
    "causes": [
     "Address over (data overflow)."
    ],
    "aliases": [
     "end code 04"
    ],
    "check": [
     "Check the PLC mode (RUN / MONITOR / PROGRAM) allows the command",
     "Check address ranges and data length in the HMI tags",
     "Check baud rate, parity, unit number and cable"
    ]
   },
   {
    "code": "0x0B",
    "name": "Not executable in PROGRAM mode",
    "causes": [
     "Not executable in PROGRAM mode."
    ],
    "aliases": [
     "end code 0B"
    ],
    "check": [
     "Check the PLC mode (RUN / MONITOR / PROGRAM) allows the command",
     "Check address ranges and data length in the HMI tags",
     "Check baud rate, parity, unit number and cable"
    ]
   },
   {
    "code": "0x0C",
    "name": "Not executable in DEBUG mode",
    "causes": [
     "Not executable in DEBUG mode."
    ],
    "aliases": [
     "end code 0C"
    ],
    "check": [
     "Check the PLC mode (RUN / MONITOR / PROGRAM) allows the command",
     "Check address ranges and data length in the HMI tags",
     "Check baud rate, parity, unit number and cable"
    ]
   },
   {
    "code": "0x0D",
    "name": "Not executable in LOCAL mode",
    "causes": [
     "Not executable in LOCAL mode."
    ],
    "aliases": [
     "end code 0D"
    ],
    "check": [
     "Check the PLC mode (RUN / MONITOR / PROGRAM) allows the command",
     "Check address ranges and data length in the HMI tags",
     "Check baud rate, parity, unit number and cable"
    ]
   },
   {
    "code": "0x10",
    "name": "Parity error",
    "causes": [
     "Parity error."
    ],
    "aliases": [
     "end code 10"
    ],
    "check": [
     "Check the PLC mode (RUN / MONITOR / PROGRAM) allows the command",
     "Check address ranges and data length in the HMI tags",
     "Check baud rate, parity, unit number and cable"
    ]
   },
   {
    "code": "0x11",
    "name": "Framing error",
    "causes": [
     "Framing error."
    ],
    "aliases": [
     "end code 11"
    ],
    "check": [
     "Check the PLC mode (RUN / MONITOR / PROGRAM) allows the command",
     "Check address ranges and data length in the HMI tags",
     "Check baud rate, parity, unit number and cable"
    ]
   },
   {
    "code": "0x12",
    "name": "Overrun",
    "causes": [
     "Overrun."
    ],
    "aliases": [
     "end code 12"
    ],
    "check": [
     "Check the PLC mode (RUN / MONITOR / PROGRAM) allows the command",
     "Check address ranges and data length in the HMI tags",
     "Check baud rate, parity, unit number and cable"
    ]
   },
   {
    "code": "0x13",
    "name": "FCS error",
    "causes": [
     "FCS error."
    ],
    "aliases": [
     "end code 13"
    ],
    "check": [
     "Check the PLC mode (RUN / MONITOR / PROGRAM) allows the command",
     "Check address ranges and data length in the HMI tags",
     "Check baud rate, parity, unit number and cable"
    ]
   },
   {
    "code": "0x14",
    "name": "Format error (parameter length error)",
    "causes": [
     "Format error (parameter length error)."
    ],
    "aliases": [
     "end code 14"
    ],
    "check": [
     "Check the PLC mode (RUN / MONITOR / PROGRAM) allows the command",
     "Check address ranges and data length in the HMI tags",
     "Check baud rate, parity, unit number and cable"
    ]
   },
   {
    "code": "0x15",
    "name": "Entry number data error (parameter error, data code error, data length error)",
    "causes": [
     "Entry number data error (parameter error, data code error, data length error)."
    ],
    "aliases": [
     "end code 15"
    ],
    "check": [
     "Check the PLC mode (RUN / MONITOR / PROGRAM) allows the command",
     "Check address ranges and data length in the HMI tags",
     "Check baud rate, parity, unit number and cable"
    ]
   },
   {
    "code": "0x16",
    "name": "Instruction not found",
    "causes": [
     "Instruction not found."
    ],
    "aliases": [
     "end code 16"
    ],
    "check": [
     "Check the PLC mode (RUN / MONITOR / PROGRAM) allows the command",
     "Check address ranges and data length in the HMI tags",
     "Check baud rate, parity, unit number and cable"
    ]
   },
   {
    "code": "0x18",
    "name": "Frame length error",
    "causes": [
     "Frame length error."
    ],
    "aliases": [
     "end code 18"
    ],
    "check": [
     "Check the PLC mode (RUN / MONITOR / PROGRAM) allows the command",
     "Check address ranges and data length in the HMI tags",
     "Check baud rate, parity, unit number and cable"
    ]
   },
   {
    "code": "0x19",
    "name": "Not executable (due to Un-executable error clear, non-registration of I/O table, etc.)",
    "causes": [
     "Not executable (due to Un-executable error clear, non-registration of I/O table, etc.)."
    ],
    "aliases": [
     "end code 19"
    ],
    "check": [
     "Check the PLC mode (RUN / MONITOR / PROGRAM) allows the command",
     "Check address ranges and data length in the HMI tags",
     "Check baud rate, parity, unit number and cable"
    ]
   },
   {
    "code": "0x20",
    "name": "I/O table generation impossible (unrecognized remote I/O unit, channel over,…",
    "causes": [
     "I/O table generation impossible (unrecognized remote I/O unit, channel over, duplication of optical transmitting I/O unit)."
    ],
    "aliases": [
     "end code 20"
    ],
    "check": [
     "Check the PLC mode (RUN / MONITOR / PROGRAM) allows the command",
     "Check address ranges and data length in the HMI tags",
     "Check baud rate, parity, unit number and cable"
    ]
   },
   {
    "code": "0xA0",
    "name": "Abort due to parity error in transmit data under process",
    "causes": [
     "Abort due to parity error in transmit data under process."
    ],
    "aliases": [
     "end code A0"
    ],
    "check": [
     "Check the PLC mode (RUN / MONITOR / PROGRAM) allows the command",
     "Check address ranges and data length in the HMI tags",
     "Check baud rate, parity, unit number and cable"
    ]
   },
   {
    "code": "0xA1",
    "name": "Abort due to framing error in transmit data under process",
    "causes": [
     "Abort due to framing error in transmit data under process."
    ],
    "aliases": [
     "end code A1"
    ],
    "check": [
     "Check the PLC mode (RUN / MONITOR / PROGRAM) allows the command",
     "Check address ranges and data length in the HMI tags",
     "Check baud rate, parity, unit number and cable"
    ]
   },
   {
    "code": "0xA2",
    "name": "Abort due to overrun in transmit data under process",
    "causes": [
     "Abort due to overrun in transmit data under process."
    ],
    "aliases": [
     "end code A2"
    ],
    "check": [
     "Check the PLC mode (RUN / MONITOR / PROGRAM) allows the command",
     "Check address ranges and data length in the HMI tags",
     "Check baud rate, parity, unit number and cable"
    ]
   },
   {
    "code": "0xA3",
    "name": "Abort due to FCS error in transmit data under process",
    "causes": [
     "Abort due to FCS error in transmit data under process."
    ],
    "aliases": [
     "end code A3"
    ],
    "check": [
     "Check the PLC mode (RUN / MONITOR / PROGRAM) allows the command",
     "Check address ranges and data length in the HMI tags",
     "Check baud rate, parity, unit number and cable"
    ]
   },
   {
    "code": "0xA4",
    "name": "Abort due to format error in transmit data under process",
    "causes": [
     "Abort due to format error in transmit data under process."
    ],
    "aliases": [
     "end code A4"
    ],
    "check": [
     "Check the PLC mode (RUN / MONITOR / PROGRAM) allows the command",
     "Check address ranges and data length in the HMI tags",
     "Check baud rate, parity, unit number and cable"
    ]
   },
   {
    "code": "0xA5",
    "name": "Abort due to frame length error in transmit data under process",
    "causes": [
     "Abort due to frame length error in transmit data under process."
    ],
    "aliases": [
     "end code A5"
    ],
    "check": [
     "Check the PLC mode (RUN / MONITOR / PROGRAM) allows the command",
     "Check address ranges and data length in the HMI tags",
     "Check baud rate, parity, unit number and cable"
    ]
   },
   {
    "code": "0xA8",
    "name": "Abort due to entry number data error in transmit data under process",
    "causes": [
     "Abort due to entry number data error in transmit data under process."
    ],
    "aliases": [
     "end code A8"
    ],
    "check": [
     "Check the PLC mode (RUN / MONITOR / PROGRAM) allows the command",
     "Check address ranges and data length in the HMI tags",
     "Check baud rate, parity, unit number and cable"
    ]
   },
   {
    "code": "0xB0",
    "name": "Un-executable due to program area capacity other than 16k bytes",
    "causes": [
     "Un-executable due to program area capacity other than 16k bytes."
    ],
    "aliases": [
     "end code B0"
    ],
    "check": [
     "Check the PLC mode (RUN / MONITOR / PROGRAM) allows the command",
     "Check address ranges and data length in the HMI tags",
     "Check baud rate, parity, unit number and cable"
    ]
   }
  ]
 },
 {
  "slug": "omron-fins",
  "brand": "Omron FINS end codes",
  "short": "Omron FINS",
  "kind": "comm",
  "series": "Omron CJ, CS, CP, NJ / NX (FINS)",
  "intro": "Omron PLCs return a 4-digit FINS end code (main + sub code) when a FINS command cannot be carried out.",
  "codes": [
   {
    "code": "0x0001",
    "name": "Service Canceled",
    "causes": [
     "Service Canceled."
    ],
    "aliases": [
     "FINS 0001",
     "end code 0001"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x0101",
    "name": "Local Error: Local node not in network",
    "causes": [
     "Local Error: Local node not in network."
    ],
    "aliases": [
     "FINS 0101",
     "end code 0101"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x0102",
    "name": "Local Error: Token Timeout",
    "causes": [
     "Local Error: Token Timeout."
    ],
    "aliases": [
     "FINS 0102",
     "end code 0102"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x0103",
    "name": "Local Error: Retries Failed",
    "causes": [
     "Local Error: Retries Failed."
    ],
    "aliases": [
     "FINS 0103",
     "end code 0103"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x0104",
    "name": "Local Error: Too many send frames",
    "causes": [
     "Local Error: Too many send frames."
    ],
    "aliases": [
     "FINS 0104",
     "end code 0104"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x0105",
    "name": "Local Error: Node address range error",
    "causes": [
     "Local Error: Node address range error."
    ],
    "aliases": [
     "FINS 0105",
     "end code 0105"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x0106",
    "name": "Local Error: Node Address Duplication",
    "causes": [
     "Local Error: Node Address Duplication."
    ],
    "aliases": [
     "FINS 0106",
     "end code 0106"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x0201",
    "name": "Destination Node Error: Destination Node not in network",
    "causes": [
     "Destination Node Error: Destination Node not in network."
    ],
    "aliases": [
     "FINS 0201",
     "end code 0201"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x0202",
    "name": "Destination Node Error: Unit Missing",
    "causes": [
     "Destination Node Error: Unit Missing."
    ],
    "aliases": [
     "FINS 0202",
     "end code 0202"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x0203",
    "name": "Destination Node Error: Third Node missing",
    "causes": [
     "Destination Node Error: Third Node missing."
    ],
    "aliases": [
     "FINS 0203",
     "end code 0203"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x0204",
    "name": "Destination Node Error: Destination Node busy",
    "causes": [
     "Destination Node Error: Destination Node busy."
    ],
    "aliases": [
     "FINS 0204",
     "end code 0204"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x0205",
    "name": "Destination Node Error: Response Timeout",
    "causes": [
     "Destination Node Error: Response Timeout."
    ],
    "aliases": [
     "FINS 0205",
     "end code 0205"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x0301",
    "name": "Controller Error: Communications Controller Error",
    "causes": [
     "Controller Error: Communications Controller Error."
    ],
    "aliases": [
     "FINS 0301",
     "end code 0301"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x0302",
    "name": "Controller Error: CPU Unit Error",
    "causes": [
     "Controller Error: CPU Unit Error."
    ],
    "aliases": [
     "FINS 0302",
     "end code 0302"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x0303",
    "name": "Controller Error: Controller Error",
    "causes": [
     "Controller Error: Controller Error."
    ],
    "aliases": [
     "FINS 0303",
     "end code 0303"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x0304",
    "name": "Controller Error: Unit number Error",
    "causes": [
     "Controller Error: Unit number Error."
    ],
    "aliases": [
     "FINS 0304",
     "end code 0304"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x0401",
    "name": "Service Unsupported: Undefined Command",
    "causes": [
     "Service Unsupported: Undefined Command."
    ],
    "aliases": [
     "FINS 0401",
     "end code 0401"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x0402",
    "name": "Service Unsupported: Not supported by Model/Version",
    "causes": [
     "Service Unsupported: Not supported by Model/Version."
    ],
    "aliases": [
     "FINS 0402",
     "end code 0402"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x0501",
    "name": "Routing Table Error: Destination address setting error",
    "causes": [
     "Routing Table Error: Destination address setting error."
    ],
    "aliases": [
     "FINS 0501",
     "end code 0501"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x0502",
    "name": "Routing Table Error: No routing tables",
    "causes": [
     "Routing Table Error: No routing tables."
    ],
    "aliases": [
     "FINS 0502",
     "end code 0502"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x0503",
    "name": "Routing Table Error: Routing table error",
    "causes": [
     "Routing Table Error: Routing table error."
    ],
    "aliases": [
     "FINS 0503",
     "end code 0503"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x0504",
    "name": "Routing Table Error: Too many delays",
    "causes": [
     "Routing Table Error: Too many delays."
    ],
    "aliases": [
     "FINS 0504",
     "end code 0504"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x1001",
    "name": "Command Format Error: Command too long",
    "causes": [
     "Command Format Error: Command too long."
    ],
    "aliases": [
     "FINS 1001",
     "end code 1001"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x1002",
    "name": "Command Format Error: Command too short",
    "causes": [
     "Command Format Error: Command too short."
    ],
    "aliases": [
     "FINS 1002",
     "end code 1002"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x1003",
    "name": "Command Format Error: Elements/Data don’t match",
    "causes": [
     "Command Format Error: Elements/Data don’t match."
    ],
    "aliases": [
     "FINS 1003",
     "end code 1003"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x1004",
    "name": "Command Format Error: Command format error",
    "causes": [
     "Command Format Error: Command format error."
    ],
    "aliases": [
     "FINS 1004",
     "end code 1004"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x1005",
    "name": "Command Format Error: Header Error",
    "causes": [
     "Command Format Error: Header Error."
    ],
    "aliases": [
     "FINS 1005",
     "end code 1005"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x1101",
    "name": "Parameter Error: Area classification missing",
    "causes": [
     "Parameter Error: Area classification missing."
    ],
    "aliases": [
     "FINS 1101",
     "end code 1101"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x1102",
    "name": "Parameter Error: Access Size Error",
    "causes": [
     "Parameter Error: Access Size Error."
    ],
    "aliases": [
     "FINS 1102",
     "end code 1102"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x1103",
    "name": "Parameter Error: Address range error",
    "causes": [
     "Parameter Error: Address range error."
    ],
    "aliases": [
     "FINS 1103",
     "end code 1103"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x1104",
    "name": "Parameter Error: Address range exceeded",
    "causes": [
     "Parameter Error: Address range exceeded."
    ],
    "aliases": [
     "FINS 1104",
     "end code 1104"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x1106",
    "name": "Parameter Error: Program Missing",
    "causes": [
     "Parameter Error: Program Missing."
    ],
    "aliases": [
     "FINS 1106",
     "end code 1106"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x1109",
    "name": "Parameter Error: Relational Error",
    "causes": [
     "Parameter Error: Relational Error."
    ],
    "aliases": [
     "FINS 1109",
     "end code 1109"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x110A",
    "name": "Parameter Error: Duplicate Data Access",
    "causes": [
     "Parameter Error: Duplicate Data Access."
    ],
    "aliases": [
     "FINS 110A",
     "end code 110A"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x110B",
    "name": "Parameter Error: Response too long",
    "causes": [
     "Parameter Error: Response too long."
    ],
    "aliases": [
     "FINS 110B",
     "end code 110B"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x110C",
    "name": "Parameter Error: Parameter Error",
    "causes": [
     "Parameter Error: Parameter Error."
    ],
    "aliases": [
     "FINS 110C",
     "end code 110C"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2002",
    "name": "Read Not Possible: Protected",
    "causes": [
     "Read Not Possible: Protected."
    ],
    "aliases": [
     "FINS 2002",
     "end code 2002"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2003",
    "name": "Read Not Possible: Table missing",
    "causes": [
     "Read Not Possible: Table missing."
    ],
    "aliases": [
     "FINS 2003",
     "end code 2003"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2004",
    "name": "Read Not Possible: Data missing",
    "causes": [
     "Read Not Possible: Data missing."
    ],
    "aliases": [
     "FINS 2004",
     "end code 2004"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2005",
    "name": "Read Not Possible: Program missing",
    "causes": [
     "Read Not Possible: Program missing."
    ],
    "aliases": [
     "FINS 2005",
     "end code 2005"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2006",
    "name": "Read Not Possible: File missing",
    "causes": [
     "Read Not Possible: File missing."
    ],
    "aliases": [
     "FINS 2006",
     "end code 2006"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2007",
    "name": "Read Not Possible: Data mismatch",
    "causes": [
     "Read Not Possible: Data mismatch."
    ],
    "aliases": [
     "FINS 2007",
     "end code 2007"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2101",
    "name": "Write Not Possible: Read Only",
    "causes": [
     "Write Not Possible: Read Only."
    ],
    "aliases": [
     "FINS 2101",
     "end code 2101"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2102",
    "name": "Write Not Possible: Protected - cannot write data link table",
    "causes": [
     "Write Not Possible: Protected - cannot write data link table."
    ],
    "aliases": [
     "FINS 2102",
     "end code 2102"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2103",
    "name": "Write Not Possible: Cannot register",
    "causes": [
     "Write Not Possible: Cannot register."
    ],
    "aliases": [
     "FINS 2103",
     "end code 2103"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2105",
    "name": "Write Not Possible: Program missing",
    "causes": [
     "Write Not Possible: Program missing."
    ],
    "aliases": [
     "FINS 2105",
     "end code 2105"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2106",
    "name": "Write Not Possible: File missing",
    "causes": [
     "Write Not Possible: File missing."
    ],
    "aliases": [
     "FINS 2106",
     "end code 2106"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2107",
    "name": "Write Not Possible: File name already exists",
    "causes": [
     "Write Not Possible: File name already exists."
    ],
    "aliases": [
     "FINS 2107",
     "end code 2107"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2108",
    "name": "Write Not Possible: Cannot change",
    "causes": [
     "Write Not Possible: Cannot change."
    ],
    "aliases": [
     "FINS 2108",
     "end code 2108"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2201",
    "name": "Not executable in current mode: Not possible during execution",
    "causes": [
     "Not executable in current mode: Not possible during execution."
    ],
    "aliases": [
     "FINS 2201",
     "end code 2201"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2202",
    "name": "Not executable in current mode: Not possible while running",
    "causes": [
     "Not executable in current mode: Not possible while running."
    ],
    "aliases": [
     "FINS 2202",
     "end code 2202"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2203",
    "name": "Not executable in current mode: Wrong PLC mode (Program)",
    "causes": [
     "Not executable in current mode: Wrong PLC mode (Program)."
    ],
    "aliases": [
     "FINS 2203",
     "end code 2203"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2204",
    "name": "Not executable in current mode: Wrong PLC mode (Debug)",
    "causes": [
     "Not executable in current mode: Wrong PLC mode (Debug)."
    ],
    "aliases": [
     "FINS 2204",
     "end code 2204"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2205",
    "name": "Not executable in current mode: Wrong PLC mode (Monitor)",
    "causes": [
     "Not executable in current mode: Wrong PLC mode (Monitor)."
    ],
    "aliases": [
     "FINS 2205",
     "end code 2205"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2206",
    "name": "Not executable in current mode: Wrong PLC mode (Run)",
    "causes": [
     "Not executable in current mode: Wrong PLC mode (Run)."
    ],
    "aliases": [
     "FINS 2206",
     "end code 2206"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2207",
    "name": "Not executable in current mode: Specified node not polling node",
    "causes": [
     "Not executable in current mode: Specified node not polling node."
    ],
    "aliases": [
     "FINS 2207",
     "end code 2207"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2208",
    "name": "Not executable in current mode: Step cannot be executed",
    "causes": [
     "Not executable in current mode: Step cannot be executed."
    ],
    "aliases": [
     "FINS 2208",
     "end code 2208"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2301",
    "name": "No such device: File device missing",
    "causes": [
     "No such device: File device missing."
    ],
    "aliases": [
     "FINS 2301",
     "end code 2301"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2302",
    "name": "No such device: Missing memory",
    "causes": [
     "No such device: Missing memory."
    ],
    "aliases": [
     "FINS 2302",
     "end code 2302"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2303",
    "name": "No such device: Clock missing",
    "causes": [
     "No such device: Clock missing."
    ],
    "aliases": [
     "FINS 2303",
     "end code 2303"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2401",
    "name": "Cannot Start/Stop: Table missing",
    "causes": [
     "Cannot Start/Stop: Table missing."
    ],
    "aliases": [
     "FINS 2401",
     "end code 2401"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2502",
    "name": "Unit Error: Memory Error",
    "causes": [
     "Unit Error: Memory Error."
    ],
    "aliases": [
     "FINS 2502",
     "end code 2502"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2503",
    "name": "Unit Error: I/O setting Error",
    "causes": [
     "Unit Error: I/O setting Error."
    ],
    "aliases": [
     "FINS 2503",
     "end code 2503"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2504",
    "name": "Unit Error: Too many I/O points",
    "causes": [
     "Unit Error: Too many I/O points."
    ],
    "aliases": [
     "FINS 2504",
     "end code 2504"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2505",
    "name": "Unit Error: CPU bus error",
    "causes": [
     "Unit Error: CPU bus error."
    ],
    "aliases": [
     "FINS 2505",
     "end code 2505"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2506",
    "name": "Unit Error: I/O Duplication",
    "causes": [
     "Unit Error: I/O Duplication."
    ],
    "aliases": [
     "FINS 2506",
     "end code 2506"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2507",
    "name": "Unit Error: I/O bus error",
    "causes": [
     "Unit Error: I/O bus error."
    ],
    "aliases": [
     "FINS 2507",
     "end code 2507"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2509",
    "name": "Unit Error: SYSMAC BUS/2 error",
    "causes": [
     "Unit Error: SYSMAC BUS/2 error."
    ],
    "aliases": [
     "FINS 2509",
     "end code 2509"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x250A",
    "name": "Unit Error: CPU Bus Unit Error",
    "causes": [
     "Unit Error: CPU Bus Unit Error."
    ],
    "aliases": [
     "FINS 250A",
     "end code 250A"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x250D",
    "name": "Unit Error: SYSMAC BUS No",
    "causes": [
     "duplication."
    ],
    "aliases": [
     "FINS 250D",
     "end code 250D"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x250F",
    "name": "Unit Error: Memory Error",
    "causes": [
     "Unit Error: Memory Error."
    ],
    "aliases": [
     "FINS 250F",
     "end code 250F"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2510",
    "name": "Unit Error: SYSMAC BUS terminator missing",
    "causes": [
     "Unit Error: SYSMAC BUS terminator missing."
    ],
    "aliases": [
     "FINS 2510",
     "end code 2510"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2601",
    "name": "Command Error: No protection",
    "causes": [
     "Command Error: No protection."
    ],
    "aliases": [
     "FINS 2601",
     "end code 2601"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2602",
    "name": "Command Error: Incorrect password",
    "causes": [
     "Command Error: Incorrect password."
    ],
    "aliases": [
     "FINS 2602",
     "end code 2602"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2604",
    "name": "Command Error: Protected",
    "causes": [
     "Command Error: Protected."
    ],
    "aliases": [
     "FINS 2604",
     "end code 2604"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2605",
    "name": "Command Error: Service already executing",
    "causes": [
     "Command Error: Service already executing."
    ],
    "aliases": [
     "FINS 2605",
     "end code 2605"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2606",
    "name": "Command Error: Service stopped",
    "causes": [
     "Command Error: Service stopped."
    ],
    "aliases": [
     "FINS 2606",
     "end code 2606"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2607",
    "name": "Command Error: No execution right",
    "causes": [
     "Command Error: No execution right."
    ],
    "aliases": [
     "FINS 2607",
     "end code 2607"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2608",
    "name": "Command Error: Settings not complete",
    "causes": [
     "Command Error: Settings not complete."
    ],
    "aliases": [
     "FINS 2608",
     "end code 2608"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x2609",
    "name": "Command Error: Necessary items not set",
    "causes": [
     "Command Error: Necessary items not set."
    ],
    "aliases": [
     "FINS 2609",
     "end code 2609"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x260A",
    "name": "Command Error: Number already defined",
    "causes": [
     "Command Error: Number already defined."
    ],
    "aliases": [
     "FINS 260A",
     "end code 260A"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x260B",
    "name": "Command Error: Error will not clear",
    "causes": [
     "Command Error: Error will not clear."
    ],
    "aliases": [
     "FINS 260B",
     "end code 260B"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x3001",
    "name": "Access Right Error: No access right",
    "causes": [
     "Access Right Error: No access right."
    ],
    "aliases": [
     "FINS 3001",
     "end code 3001"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   },
   {
    "code": "0x4001",
    "name": "Abort: Service aborted",
    "causes": [
     "Abort: Service aborted."
    ],
    "aliases": [
     "FINS 4001",
     "end code 4001"
    ],
    "check": [
     "Check node, network and unit numbers and routing tables",
     "Check the PLC mode and that the memory area / address exists",
     "Check cables, terminators and Ethernet / serial settings"
    ]
   }
  ]
 },
 {
  "slug": "siemens-ppi",
  "brand": "Siemens S7-200 PPI errors",
  "short": "S7-200 PPI",
  "kind": "comm",
  "series": "SIMATIC S7-200 (PPI)",
  "intro": "Siemens S7-200 PLCs return PDU header error codes on PPI links; HMIs show them as a 4-digit hex value (relay flag, main response code, sub code).",
  "codes": [
   {
    "code": "0x0001",
    "name": "Hardware Fault",
    "causes": [
     "Hardware Fault."
    ],
    "aliases": [
     "PPI 0001"
    ],
    "check": [
     "Check the address and data type used by the HMI exists in the S7-200",
     "Check the PPI station addresses, baud rate and cable / adapter",
     "Check the PLC mode for write requests"
    ]
   },
   {
    "code": "0x0003",
    "name": "Object access not allowed",
    "causes": [
     "Object access not allowed."
    ],
    "aliases": [
     "PPI 0003"
    ],
    "check": [
     "Check the address and data type used by the HMI exists in the S7-200",
     "Check the PPI station addresses, baud rate and cable / adapter",
     "Check the PLC mode for write requests"
    ]
   },
   {
    "code": "0x0004",
    "name": "Context not supported",
    "causes": [
     "Context not supported."
    ],
    "aliases": [
     "PPI 0004"
    ],
    "check": [
     "Check the address and data type used by the HMI exists in the S7-200",
     "Check the PPI station addresses, baud rate and cable / adapter",
     "Check the PLC mode for write requests"
    ]
   },
   {
    "code": "0x0005",
    "name": "Address out of range",
    "causes": [
     "Address out of range."
    ],
    "aliases": [
     "PPI 0005"
    ],
    "check": [
     "Check the address and data type used by the HMI exists in the S7-200",
     "Check the PPI station addresses, baud rate and cable / adapter",
     "Check the PLC mode for write requests"
    ]
   },
   {
    "code": "0x0006",
    "name": "Address out of range",
    "causes": [
     "Address out of range."
    ],
    "aliases": [
     "PPI 0006"
    ],
    "check": [
     "Check the address and data type used by the HMI exists in the S7-200",
     "Check the PPI station addresses, baud rate and cable / adapter",
     "Check the PLC mode for write requests"
    ]
   },
   {
    "code": "0x0007",
    "name": "Write Data size mismatch",
    "causes": [
     "Write Data size mismatch."
    ],
    "aliases": [
     "PPI 0007"
    ],
    "check": [
     "Check the address and data type used by the HMI exists in the S7-200",
     "Check the PPI station addresses, baud rate and cable / adapter",
     "Check the PLC mode for write requests"
    ]
   },
   {
    "code": "0x000A",
    "name": "Object does not exist",
    "causes": [
     "Object does not exist."
    ],
    "aliases": [
     "PPI 000A"
    ],
    "check": [
     "Check the address and data type used by the HMI exists in the S7-200",
     "Check the PPI station addresses, baud rate and cable / adapter",
     "Check the PLC mode for write requests"
    ]
   },
   {
    "code": "0x8000",
    "name": "Function being used",
    "causes": [
     "Function being used."
    ],
    "aliases": [
     "PPI 8000"
    ],
    "check": [
     "Check the address and data type used by the HMI exists in the S7-200",
     "Check the PPI station addresses, baud rate and cable / adapter",
     "Check the PLC mode for write requests"
    ]
   },
   {
    "code": "0x8001",
    "name": "Action is not allowed in current mode",
    "causes": [
     "Action is not allowed in current mode."
    ],
    "aliases": [
     "PPI 8001"
    ],
    "check": [
     "Check the address and data type used by the HMI exists in the S7-200",
     "Check the PPI station addresses, baud rate and cable / adapter",
     "Check the PLC mode for write requests"
    ]
   },
   {
    "code": "0x8101",
    "name": "Hardware fault",
    "causes": [
     "Hardware fault."
    ],
    "aliases": [
     "PPI 8101"
    ],
    "check": [
     "Check the address and data type used by the HMI exists in the S7-200",
     "Check the PPI station addresses, baud rate and cable / adapter",
     "Check the PLC mode for write requests"
    ]
   },
   {
    "code": "0x8103",
    "name": "Access not allowed",
    "causes": [
     "Access not allowed."
    ],
    "aliases": [
     "PPI 8103"
    ],
    "check": [
     "Check the address and data type used by the HMI exists in the S7-200",
     "Check the PPI station addresses, baud rate and cable / adapter",
     "Check the PLC mode for write requests"
    ]
   },
   {
    "code": "0x8104",
    "name": "Function not supported",
    "causes": [
     "Function not supported."
    ],
    "aliases": [
     "PPI 8104"
    ],
    "check": [
     "Check the address and data type used by the HMI exists in the S7-200",
     "Check the PPI station addresses, baud rate and cable / adapter",
     "Check the PLC mode for write requests"
    ]
   },
   {
    "code": "0x8105",
    "name": "Address invalid",
    "causes": [
     "Address invalid."
    ],
    "aliases": [
     "PPI 8105"
    ],
    "check": [
     "Check the address and data type used by the HMI exists in the S7-200",
     "Check the PPI station addresses, baud rate and cable / adapter",
     "Check the PLC mode for write requests"
    ]
   },
   {
    "code": "0x8106",
    "name": "Data Type not supported",
    "causes": [
     "Data Type not supported."
    ],
    "aliases": [
     "PPI 8106"
    ],
    "check": [
     "Check the address and data type used by the HMI exists in the S7-200",
     "Check the PPI station addresses, baud rate and cable / adapter",
     "Check the PLC mode for write requests"
    ]
   },
   {
    "code": "0x8107",
    "name": "Data Type is not consistent with size",
    "causes": [
     "Data Type is not consistent with size."
    ],
    "aliases": [
     "PPI 8107"
    ],
    "check": [
     "Check the address and data type used by the HMI exists in the S7-200",
     "Check the PPI station addresses, baud rate and cable / adapter",
     "Check the PLC mode for write requests"
    ]
   },
   {
    "code": "0x810A",
    "name": "Object does not exist",
    "causes": [
     "Object does not exist."
    ],
    "aliases": [
     "PPI 810A"
    ],
    "check": [
     "Check the address and data type used by the HMI exists in the S7-200",
     "Check the PPI station addresses, baud rate and cable / adapter",
     "Check the PLC mode for write requests"
    ]
   },
   {
    "code": "0x8500",
    "name": "PDU Size is incorrect",
    "causes": [
     "PDU Size is incorrect."
    ],
    "aliases": [
     "PPI 8500"
    ],
    "check": [
     "Check the address and data type used by the HMI exists in the S7-200",
     "Check the PPI station addresses, baud rate and cable / adapter",
     "Check the PLC mode for write requests"
    ]
   },
   {
    "code": "0x8702",
    "name": "Address is invalid",
    "causes": [
     "Address is invalid."
    ],
    "aliases": [
     "PPI 8702"
    ],
    "check": [
     "Check the address and data type used by the HMI exists in the S7-200",
     "Check the PPI station addresses, baud rate and cable / adapter",
     "Check the PLC mode for write requests"
    ]
   },
   {
    "code": "0xD201",
    "name": "Block name syntax error",
    "causes": [
     "Block name syntax error."
    ],
    "aliases": [
     "PPI D201"
    ],
    "check": [
     "Check the address and data type used by the HMI exists in the S7-200",
     "Check the PPI station addresses, baud rate and cable / adapter",
     "Check the PLC mode for write requests"
    ]
   },
   {
    "code": "0xD202",
    "name": "Error with function parameter",
    "causes": [
     "Error with function parameter."
    ],
    "aliases": [
     "PPI D202"
    ],
    "check": [
     "Check the address and data type used by the HMI exists in the S7-200",
     "Check the PPI station addresses, baud rate and cable / adapter",
     "Check the PLC mode for write requests"
    ]
   },
   {
    "code": "0xD203",
    "name": "Error with block type",
    "causes": [
     "Error with block type."
    ],
    "aliases": [
     "PPI D203"
    ],
    "check": [
     "Check the address and data type used by the HMI exists in the S7-200",
     "Check the PPI station addresses, baud rate and cable / adapter",
     "Check the PLC mode for write requests"
    ]
   },
   {
    "code": "0xD204",
    "name": "No linked block",
    "causes": [
     "No linked block."
    ],
    "aliases": [
     "PPI D204"
    ],
    "check": [
     "Check the address and data type used by the HMI exists in the S7-200",
     "Check the PPI station addresses, baud rate and cable / adapter",
     "Check the PLC mode for write requests"
    ]
   },
   {
    "code": "0xD205",
    "name": "Object already exists",
    "causes": [
     "Object already exists."
    ],
    "aliases": [
     "PPI D205"
    ],
    "check": [
     "Check the address and data type used by the HMI exists in the S7-200",
     "Check the PPI station addresses, baud rate and cable / adapter",
     "Check the PLC mode for write requests"
    ]
   },
   {
    "code": "0xD206",
    "name": "Object already exists",
    "causes": [
     "Object already exists."
    ],
    "aliases": [
     "PPI D206"
    ],
    "check": [
     "Check the address and data type used by the HMI exists in the S7-200",
     "Check the PPI station addresses, baud rate and cable / adapter",
     "Check the PLC mode for write requests"
    ]
   },
   {
    "code": "0xD207",
    "name": "Block already used in EPROM",
    "causes": [
     "Block already used in EPROM."
    ],
    "aliases": [
     "PPI D207"
    ],
    "check": [
     "Check the address and data type used by the HMI exists in the S7-200",
     "Check the PPI station addresses, baud rate and cable / adapter",
     "Check the PLC mode for write requests"
    ]
   },
   {
    "code": "0xD209",
    "name": "Block does not exist",
    "causes": [
     "Block does not exist."
    ],
    "aliases": [
     "PPI D209"
    ],
    "check": [
     "Check the address and data type used by the HMI exists in the S7-200",
     "Check the PPI station addresses, baud rate and cable / adapter",
     "Check the PLC mode for write requests"
    ]
   },
   {
    "code": "0xD20E",
    "name": "No Block does not exist",
    "causes": [
     "No Block does not exist."
    ],
    "aliases": [
     "PPI D20E"
    ],
    "check": [
     "Check the address and data type used by the HMI exists in the S7-200",
     "Check the PPI station addresses, baud rate and cable / adapter",
     "Check the PLC mode for write requests"
    ]
   },
   {
    "code": "0xD210",
    "name": "Block number incorrect",
    "causes": [
     "Block number incorrect."
    ],
    "aliases": [
     "PPI D210"
    ],
    "check": [
     "Check the address and data type used by the HMI exists in the S7-200",
     "Check the PPI station addresses, baud rate and cable / adapter",
     "Check the PLC mode for write requests"
    ]
   }
  ]
 }
];
