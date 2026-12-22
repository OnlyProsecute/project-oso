#include "ledHandler.h"

void ledblink(int type) {
  switch(type) {
    case 0:
      digitalWrite(REDPIN, HIGH);
      digitalWrite(GREENPIN, HIGH);
      delay(1000);
      digitalWrite(REDPIN, LOW);
      digitalWrite(GREENPIN, LOW);
      delay(1000);
      break;
    case 1:
      digitalWrite(REDPIN, HIGH);
      delay(LEDDELAY);
      digitalWrite(REDPIN, LOW);
      delay(LEDDELAY);
      break;
    case 2:
      digitalWrite(GREENPIN, HIGH);
      delay(LEDDELAY);
      digitalWrite(GREENPIN, LOW);
      delay(LEDDELAY);
      break;
  }
}