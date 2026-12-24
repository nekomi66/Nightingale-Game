// story7 · 潮汐来信 · English overlay · part1
// 271 entries — order must match zh.json exactly
module.exports = [
  'Letters of the Tide',                                                    // 000 meta/title
  'Night Seven · Tide',                                                     // 001 meta/tagline
  'Some letters only need to be written',                                   // 002 meta/subtitle
  'You can only reach the tower when the tide is out',                      // 003 meta/hint
  'Tide',                                                                   // 004 meta.titleChars[0] — whole word
  '',                                                                       // 005 meta.titleChars[1] — not translated
  'Tide',                                                                   // 006 themes/tide/name
  'Lamp',                                                                   // 007 themes/lamp/name
  'A rusted brass key',                                                     // 008 clues/key/name
  'It hung over the lintel. She always said the tower was never locked.',   // 009
  'The old radio',                                                          // 010 clues/radio/name
  'The dial stuck at 87.6 and would not turn again.',                       // 011
  'The tide table',                                                         // 012 clues/tideNote/name
  'Every page had a time circled — not high tide, but low.',                // 013
  'The first letter',                                                       // 014 clues/letter1/name
  'Written to someone with no name. The salutation was just "You".',        // 015
  'The seventh letter',                                                     // 016 clues/letter7/name
  'One line only: I admit I was afraid.',                                   // 017
  'The eleventh letter',                                                    // 018 clues/letter11/name
  'The address was finished, the stamp was on — it was simply never sent.', // 019
  'A faded photograph',                                                     // 020 clues/photo/name
  'Two people beneath the tower. One with their back to the camera.',       // 021
  'The keeper\'s lamp',                                                     // 022 clues/lamp/name
  'Dark for a long time. Salt had gathered inside the glass.',              // 023
  'Read aloud',                                                             // 024 memories/0/name
  'You read all eleven letters. The tide drew back, as if it had never come.', // 025
  'Left behind',                                                            // 026 memories/1/name
  'You did not read. You put the letters back in the drawer, and let them keep waiting.', // 027
  'A reply',                                                                // 028 memories/2/name
  'You wrote a twelfth. This time, you signed your own name.',              // 029
  'To the sea',                                                             // 030 memories/3/name
  'You gave them to the ebb. Some things, the sea keeps better than we do.', // 031
  'Light the lamp',                                                         // 032 memories/4/name
  'You cleaned the glass and turned the switch. The tower lit, as if she had never left.', // 033
  'Eleven letters',                                                         // 034 ach/0/name
  'Read every letter you could find.',                                      // 035
  'Lit again',                                                              // 036 ach/1/name
  'Let the keeper\'s lamp burn once more.',                                 // 037
  'The twelfth',                                                            // 038 ach/2/name
  'Finish it for her, and sign it for yourself.',                           // 039
  'Read to you',                                                            // 040 ach/3/name
  'Read the unsent ones aloud to the sea.',                                 // 041
  'Turn the dial to the stuck frequency.',                                  // 042 ach/4/desc
  'Do nothing at all',                                                      // 044 ach/5/name
  'For a whole night, you only sat.',                                       // 045 ach/5/desc
  'Low tide',                                                               // 046 nights/0/name
  'The sea lends you the path, and takes it back before dawn.',             // 047
  'That lamp at the top went out long ago.',                                // 048 hotspot/arrive
  'It sounds like paper inside the drawer.',                                // 049 hotspot/room
  'The tide was out.',                                                      // 050 arrive/0
  'The causeway to the lighthouse rose from the water. The wood was black, and creaked underfoot.', // 051
  'The third month after she was gone, you finally came.',                  // 052 arrive/2 (whisper)
  'A key hung on the lintel, rusted until you could barely tell its colour.', // 053 arrive/3
  'You took it down and closed it in your palm. Cold.',                     // 054 arrive/4
  '——She always said the tower was never locked. The key was just a reason to come in.', // 055 arrive/5 (echo)
  'Push the door open',                                                     // 056 arrive/c0
  'Stand on the causeway a while',                                          // 057 arrive/c1
  'Look at the tide first',                                                 // 058 arrive/c2
  'You did not go in at once.',                                             // 059 bridge/0
  'The causeway swayed faintly underfoot. The sea had drawn far back, leaving the flats pitted with tiny holes.', // 060
  'The wind tasted of salt. You narrowed your eyes and saw the old water marks stripe the tower.', // 061
  'You noticed you were counting: from this end of the bridge to the tower, thirty-seven steps.', // 062 whisper
  'At the thirty-seventh step, you did not walk across.',                   // 063 bridge/4
  '<span class="hl">Some paths, once you reach them, ask you to stand still first.</span>', // 064 bridge/5
  'Go in anyway',                                                           // 065 bridge/c0
  'Sit down',                                                               // 066 bridge/c1
  'Look back at the causeway',                                              // 067 bridge/c2
  'You sat on the edge of the causeway, your legs hanging over.',           // 068 sit/0
  'The tide sounded far away. Not waves — the quiet that is left after water withdraws.', // 069
  '——As a child you sat here. She mended a net beside you, never asking if you were cold.', // 070 whisper
  'You sat a long time, long enough for the sky to darken another shade.',  // 071 sit/3
  '<span class="hl">You did nothing. This time, you allowed yourself to do nothing.</span>', // 072 sit/4
  'Get up and go into the tower',                                           // 073 sit/c0
  'You crouched to look at the flats the tide had uncovered.',              // 074 tide_out/0
  'A folded sheet was wedged between stones, swollen with water.',          // 075
  'You opened it. A page of the tide table, with many times circled.',      // 076
  'You thought they were high tides. Look closer: every circled one was low.', // 077 whisper
  '<span class="hl">What she recorded was never when the water came, but when it left.</span>', // 078
  'Put the tide table in your pocket',                                      // 079 tide_out/c0
  'Look for more',                                                          // 080 tide_out/c1
  'You turned over a few more stones.',                                     // 081 more_tide/0
  'No more paper. Only an empty shell, and a short length of red cord worn smooth.', // 082
  'The tide was on its way back. The causeway would shorten, inch by inch.', // 083 whisper
  'You stood and brushed the mud from your hands.',                         // 084
  'Go into the tower',                                                      // 085 more_tide/c0
  'The key slid in and turned half a circle before it opened.',             // 086 door/0
  'Just as she said — never locked.',                                       // 087 door/1
  'Inside there was a smell: salt, old wood, and a faint trace of kerosene.', // 088
  '——Lamp oil. The lamp was out, but the smell remained.',                  // 089 echo
  'You stood in the doorway and did not turn on the light at once.',        // 090
  'Turn on the light',                                                      // 091 door/c0
  'Walk in by the dim light',                                               // 092 door/c1
  'Call out to her',                                                        // 093 door/c2
  '"Is anyone here?"',                                                      // 094 call/0
  'Your voice went once around the tower and came back lighter.',           // 095
  'No one answered. You had not truly expected anyone to.',                 // 096 whisper
  'The tower was round. The voice climbed the wall, and where the light ended, it was gone.', // 097
  'Walk further in',                                                        // 098 call/c0
  'You found the switch on the wall and pressed it.',                       // 099 room_light/0
  'The light came on — an old incandescent bulb, humming.',                 // 100
  'The whole room appeared at once: a table, a chair, a chest of drawers, a radio on top.', // 101
  '<span class="hl">Everything was exactly in place, as if its owner had only stepped out to buy something.</span>', // 102
  'Open the drawer',                                                        // 103 room_light/c0
  'Look at the radio',                                                      // 104 room_light/c1
  'Go to the window',                                                       // 105 room_light/c2
  'You walked in by the light coming through the round window.',            // 106 room/0
  'A polished track ran across the floor from the door to the window.',     // 107
  'She had worn it walking back and forth. Year after year, on the same line.', // 108 whisper
  'You stepped onto it; your sole could feel the smoothness.',              // 109
  'Open the drawer',                                                        // 110 room/c0
  'Go to the window',                                                       // 111 room/c1
  'Look at the radio',                                                      // 112 room/c2
  'A photograph sat on the sill, face down.',                               // 113 window/0
  'You turned it over. A picture of two people beneath the tower, the sea behind them.', // 114
  'One was her. The other had their back to the camera; you could not tell who.', // 115
  '——She had laid it face down. Not thrown away — just turned toward the wall.', // 116 echo
  '<span class="hl">On the back, in small writing: "Turn it over at low tide."</span>', // 117
  'Turn the photograph face up',                                            // 118 window/c0
  'Put it back the way she had it',                                         // 119 window/c1
  'You turned the photograph toward yourself.',                             // 120 photo_front/0
  'The one with their back to the camera wore your father\'s coat.',         // 121
  'So it was no stranger.',                                                 // 122 whisper
  'You stared a long time. Even in the photograph, the sea was at low tide.', // 123
  '<span class="hl">She had left the part that hurt most facing the wall.</span>', // 124
  'Go open the drawer',                                                     // 125 photo_front/c0
  'You put the photograph back exactly as it was.',                         // 126 photo_back/0
  'Something she did not want to see — you would not see it for her.',      // 127
  '——You let your hand rest a moment on the frame, like tucking in someone\'s blanket.', // 128 echo
  'Go open the drawer',                                                     // 129 photo_back/c0
  'The chest had three drawers. The top two were empty.',                   // 130 drawer/0
  'The third was stuck. You pulled twice before it came out.',              // 131
  'Inside were letters. A stack, tied with red cord.',                      // 132
  'You counted: eleven. Each had an address written, a stamp stuck on.',    // 133
  'Not one had been sent.',                                                 // 134 whisper
  '<span class="hl">The top one was addressed to just two words: "To you." No name.</span>', // 135
  'Read the first letter',                                                  // 136 drawer/c0
  'Not open it yet',                                                        // 137 drawer/c1
  'Look at the radio',                                                      // 138 drawer/c2
  'You held the stack of letters in your hands.',                           // 139 hold_letters/0
  'The paper was light, yet heavier than it looked.',                       // 140
  'Eleven letters. She wrote for eleven years.',                            // 141 whisper
  'You did not open them. You tied the red cord as it had been.',           // 142
  'Read the first letter after all',                                        // 143 hold/c0
  'Set them aside',                                                         // 144 hold/c1
  'The radio on the cabinet had a dial stuck on one frequency.',            // 145 radio_first/0
  'You tried to turn it; it would not move. It rested on 87.6.',            // 146
  '——87.6. She said that was the sound of the sea; every other station was people talking.', // 147 echo
  'You leaned close to listen. Static, like a far-off wave.',               // 148
  'Listen a little longer',                                                 // 149 radio_first/c0
  'Go open the drawer',                                                     // 150 radio_first/c1
  'You put your ear against the radio.',                                    // 151 radio_listen/0
  'In the static, someone seemed to be reading something. No words you could catch — only a very slow sentence.', // 152
  'It was her voice. You could not really have heard it.',                  // 153 whisper
  '<span class="hl">And yet you were certain it was meant for someone.</span>', // 154
  'Go find the letters',                                                    // 155 radio_listen/c0
  'You opened the first letter.',                                           // 156 first/0
  'The handwriting was careful, stroke by stroke, like a schoolchild\'s.', // 157
  '"Low tide today. I walked to the end of the bridge. You weren\'t there. I wasn\'t sad — I just wrote it down."', // 158
  '——The signature was blank. She had saved her name for the last letter.', // 159 echo
  '<span class="hl">Then you understood: these eleven were not written to anyone else — they were written to your whole childhood.</span>', // 160
  'Keep reading',                                                           // 161 first/c0
  'Close it — that\'s enough for today',                                    // 162 first/c1
  'Eleven letters',                                                         // 163 nights/1/name
  'The sea lends you the path for one more night, so you have one more night.', // 164
  'The red cord had loosened; the letters could be drawn out one by one.',  // 165 hotspot
  'The second night, you came again.',                                      // 166 night2_start/0
  'The tide went out on time. The causeway appeared on time. As if someone were holding the door for you.', // 167
  'On the third night, the path might not be given.',                       // 168 whisper
  'You went straight to the chest and sat down, spreading the letters on the table.', // 169
  'Read them one after another',                                            // 170 n2s/c0
  'Turn to the last one first',                                             // 171 n2s/c1
  'Go find the lamp',                                                       // 172 n2s/c2
  'You read, skipping about. The second, the fourth, the sixth.',           // 173 middle/0
  'Some were a single line; some filled two full pages.',                   // 174
  'Written to the sea, to a lamp, to a name that never came back.',         // 175
  '——"Windy today. I cleaned the lamp glass three times. Not that I feared it going out — I feared it forgetting it should shine."', // 176 echo
  '<span class="hl">In the fourth, she said "afraid" for the first time.</span>', // 177
  'Turn to the seventh letter',                                             // 178 middle/c0
  'Go find the lamp',                                                       // 179 middle/c1
  'The seventh letter had just one line.',                                  // 180 seventh/0
  '"I admit I was afraid."',                                                // 181
  'The ink had bloomed a little around the word "afraid", as if the pen had rested there a long time.', // 182 whisper
  'You touched the spot with your fingertip. The paper was raised.',        // 183
  '<span class="hl">She had never said it to anyone. She wrote it down, and still did not send it.</span>', // 184
  'Go on',                                                                  // 185 seventh/c0
  'Close your eyes and sit a while',                                        // 186 seventh/c1
  'You closed the letter and sat in the darkening tower.',                  // 187 silence_room/0
  'The lamp was off. The radio hissed.',                                    // 188
  '——You did nothing. So "being with" can be this: doing nothing.',         // 189 echo
  'After a long while, you opened your eyes again.',                        // 190
  'Read the last letter',                                                   // 191 silence/c0
  'You climbed the stairs toward the lamp room.',                           // 192 lamp_room/0
  'It was colder up there. Glass on every side, filmed with a thin salt frost.', // 193
  'The lamp was still there; a white layer had settled in the glass.',      // 194
  'The last time she cleaned it, she had not finished.',                    // 195 whisper
  '<span class="hl">The switch was right at hand. You did not press it at once.</span>', // 196
  'Clean the glass',                                                        // 197 lamp_room/c0
  'Go down and read the letters first',                                     // 198 lamp_room/c1
  'Stand still beneath the lamp',                                           // 199 lamp_room/c2
  'You cleaned the glass with your sleeve. Salt fell away in layers, like very fine snow.', // 200
  'The glass cleared slowly, and the sea outside came into view.',          // 201
  '——This was what she did every day. Wipe away the salt so the light could get out.', // 202 echo
  'Your hand stopped. The glass was clear enough to show your face.',       // 203
  'Turn the switch',                                                        // 204 lamp_clean/c0
  'Not yet',                                                                // 205 lamp_clean/c1
  'You neither lit the lamp nor went down.',                                // 206 lamp_wait/0
  'You just stood beneath it, watching the sea go dark.',                   // 207
  'She said this lamp was not for ships to see, but for those on shore waiting for ships.', // 208 whisper
  'All at once you were the one being lit.',                                // 209
  'Turn the switch',                                                        // 210 lamp_wait/c0
  'Go downstairs',                                                          // 211 lamp_wait/c1
  'You turned the switch.',                                                 // 212 lamp_on/0
  'The lamp dimmed for a moment, then shone steadily, sweeping round and round.', // 213
  '——A white line appeared on the water, from the tower\'s foot to where sight gave out.', // 214 echo
  '<span class="hl">The tower was lit. After all this time, it was lit again.</span>', // 215
  'Go down and read the last letter',                                       // 216 lamp_on/c0
  'The static in the radio suddenly grew clearer.',                         // 217 storm/0
  'You heard her read a date — the date you left.',                         // 218
  'She had read that day to the sea, heaven knows how many times.',         // 219 whisper
  '<span class="hl">Some farewells, it turns out, must be said again every day.</span>', // 220
  'Go read the last letter',                                                // 221 storm/c0
  'Turn off the radio',                                                     // 222 storm/c1
  'The last letter. The eleventh.',                                         // 223 eleven/0
  'The envelope was fuller; something else was folded in with the paper.',  // 224
  'You opened it. There was one line on the sheet:',                        // 225
  '"This time I wrote your name as the address. And still I did not send it."', // 226
  '——A blank sheet slipped out. A pen lay beside it, as if waiting for you to write.', // 227 echo
  '<span class="hl">She had left the last letter unfinished.</span>',       // 228
  'Finish reading it for her',                                              // 229 eleven/c0
  'Write the twelfth letter',                                               // 230 eleven/c1
  'Give the eleven to the ebb tide',                                        // 231 eleven/c2
  'Close the drawer and do nothing',                                        // 232 eleven/c3
  'Look at the lamp once more',                                             // 233 eleven/c4
  'You climbed the tower once more.',                                       // 234 lamp_farewell/0
  'The lamp was still turning. The white line was still on the sea.',       // 235
  '——This time you did not clean the glass. You only stood in the light and let it fall on you.', // 236 echo
  '<span class="hl">At last you understood: what she cleaned was not the lamp, but the way home.</span>', // 237
  'Go down — leave it burning',                                             // 238 lamp_farewell/c0
  'You sat down and took up the pen.',                                      // 239 write_back/0
  'There was still ink. She could not have put it down long ago.',          // 240
  'You wrote the first line on the blank sheet. Very slowly.',              // 241
  'You did not write "I forgive you", nor "I miss you".',                   // 242 whisper
  'You wrote:',                                                             // 243
  '"I came. I keep the lamp lit for you. This one, I am sending."',         // 244 echo
  '<span class="hl">At the signature, for the first time, you wrote your own name.</span>', // 245
  'Fold the letter',                                                        // 246 write_back/c0
  'You finished reading all eleven letters.',                               // 247 end_read/0
  'From "To you", all the way to that last blank sheet.',                   // 248
  '——Your voice wound up the round tower, reached the lamp, and scattered in the light.', // 249 echo
  'Dawn began. The ebb reached its end, and the edge of the causeway left the water.', // 250
  '<span class="hl">You stacked the letters in order and tied them with the cord. This time, you knew what each one said.</span>', // 251
  'You closed the drawer and rested your hand on it a while.',              // 252 end_keep/0
  'The eleven letters were still inside, the red cord neatly tied.',        // 253
  'Some things she had written for eleven years and never been ready to send. Who were you to decide for her.', // 254 whisper
  'You turned off the light and closed the door behind you.',               // 255
  '<span class="hl">You kept the key. The door was still unlocked — as she had said.</span>', // 256
  'You folded the twelfth letter and wrote the address.',                   // 257 end_letter/0
  'This time, in the recipient line, you wrote her name.',                  // 258
  'You walked to the end of the causeway and dropped the letter into the ebbing sea.', // 259
  '——The paper floated a moment, then sank slowly, like a letter finally opened.', // 260 echo
  '<span class="hl">You did not write "goodbye". You wrote: "I came."</span>', // 261
  'You spread out the eleven letters and set them one by one in the ebbing water.', // 262
  'The paper drank, and the words began to run — first the country, then the names, then all the "To you"s.', // 263
  'You did not read them aloud. The sea would read them for you, in its own way.', // 264 whisper
  'The tide drew back, carrying the paper away sheet by sheet.',            // 265
  '<span class="hl">The sea keeps no letters. It only carries words to a place where no reply is needed.</span>', // 266
  'You left the lamp burning, went down, and closed the door.',             // 267 end_lamp/0
  'Dawn came; in daylight the lighthouse looked ordinary — an old, paint-peeled round tower.', // 268
  '——But you knew: at night it would shine, ring upon ring, out to where sight gave out.', // 269 echo
  'You looked back once.',                                                  // 270
  '<span class="hl">The lamp was still lit. As if she had never left, as if you had never really gone far.</span>' // 271
];
