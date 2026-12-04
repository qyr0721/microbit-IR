#include "pxt.h"
#include <map>
#include <vector>
#include "ReceiverIR.h"
using namespace pxt;
// NOTE: intentionally no 'typedef' line here.
// pxt copies lines starting with typedef into pointers.cpp, where <vector> is not included,
// which breaks the build with: 'vector' does not name a type (microsoft/pxt-microbit#4812).

enum class Pins{
  P0=  3,
  P1=  2,
  P2=  1,
  P3=  4,
  P4=  5,
  P5=  17,
  P6=  12,
  P7=  11,
  P8=  18,
  P9=  10,
  P10= 6,
  P11= 26,
  P12= 20,
  P13= 23,
  P14= 22,
  P15= 21,
  P16= 16,
  P19= 0,
  P20= 30
};

enum class RemoteButton {
    CH_MINUS = 0x45,
	  CH = 0x46,
	  CH_Add = 0x47,
	  PREV = 0x44,
	  PLAY = 0x43,
	  NUM_200 = 0xd,
	  NEXT = 0x40,
	  NUM_100 = 0x19,
	  Minus = 0x7,
	  Add = 0x15,
	  EQ = 0x9,
	  NUM0 = 0x16,
	  NUM1 = 0xc,
	  NUM2 = 0x18,
	  NUM3 = 0x5e,
	  NUM4 = 0x8,
	  NUM5 = 0x1c,
	  NUM6 = 0x5a,
	  NUM7 = 0x42,
	  NUM8 = 0x52,
	  NUM9 = 0x4A
};

//% color=50 weight=19
//% icon="\uf1eb"
namespace Mbit_IR { 
  map<RemoteButton, vector<Action>> actions;
  map<RemoteButton, uint32_t> lastact;
  Timer tsb; 
  uint8_t buf[32];
  uint32_t now;
  ReceiverIR *rx;
  RemoteIR::Format fmt = RemoteIR::UNKNOWN;
  uint8_t lastRaw = 0;
  Action anyAction = NULL;

  /**
  * button pushed.
  */
  //% blockId=ir_received_left_event
  //% block="on |%btn| button pressed"
  void onPressEvent(RemoteButton btn, Action body) {
    //if(actions.find(btn) == actions.end()) actions[btn] = new vector();
    actions[btn].push_back(body);
  }

  /**
  * Returns the raw command byte decoded from the last IR frame.
  */
  //% blockId=ir_raw_code
  //% block="ir raw code"
  int rawCode() {
    return (int)lastRaw;
  }

  /**
  * Runs when any IR code is received (no code-table filtering).
  */
  //% blockId=ir_on_any
  //% block="on any ir code"
  void onAnyCode(Action body) {
    anyAction = body;
  }

  void cA(vector<Action> runner){for(int i=0;i<runner.size();i++){runAction0(runner[i]);} }

  void onReceivable(){
    int x = rx->getData(&fmt, buf, 32 * 8);
    if (x <= 0) return;
    lastRaw = buf[2];
    now = tsb.read_ms();
    if (anyAction != NULL && now - lastact[(RemoteButton)0xff] >= 80) {
      lastact[(RemoteButton)0xff] = now;
      runAction0(anyAction);
    }
    if(actions.find((RemoteButton)buf[2]) == actions.end()) return;
    if(now - lastact[(RemoteButton)buf[2]] < 100) return;
    lastact[(RemoteButton)buf[2]] = now;
    cA(actions[(RemoteButton)buf[2]]); 
  }

  void monitorIR(){
    while(1){
      while(rx->getState() != ReceiverIR::Received){ 
        uBit.sleep(50);
      }
      onReceivable();
    }
  }

  /**
  * initialises local variablesssss
  */
  //% blockId=ir_init
  //% block="connect ir receiver to %pin"
  void init(Pins pin){
    rx = new ReceiverIR((PinName)pin);
    tsb.start(); //interrupt timer for debounce
    create_fiber(monitorIR);
  }
}
