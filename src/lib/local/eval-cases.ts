/**
 * Held-out questions for the local classifier. None of these sentences appear in
 * the training paraphrases, and none are copied from corpus wording, so the
 * published accuracy is a real check rather than a memory test.
 *
 * They are deliberately plain: the kind of sentence someone types before they
 * know any legal words.
 */
export const EVAL_CASES: { text: string; expected: string }[] = [
  // identity documents
  { text: 'how to apply for a gender certificate at the collector office', expected: 'identity-docs' },
  { text: 'my aadhaar says male but i am a woman', expected: 'identity-docs' },
  { text: 'can i change the name on my school leaving certificate', expected: 'identity-docs' },
  { text: 'i need proof of identity to open a bank account', expected: 'identity-docs' },
  { text: 'the office wants an affidavit and i cannot afford a lawyer', expected: 'identity-docs' },
  { text: 'my papers were taken by my family', expected: 'identity-docs' },
  { text: 'is self declaration enough for the certificate now', expected: 'identity-docs' },

  // shelter
  { text: 'can you tell me a place where i can sleep tonight', expected: 'shelter' },
  { text: 'i am outside the station and it is cold', expected: 'shelter' },
  { text: 'the shelter near me says it is full', expected: 'shelter' },
  { text: 'i need a bed for the night', expected: 'shelter' },
  { text: 'is there any government home for trans people', expected: 'shelter' },
  { text: 'i have nowhere to spend the night', expected: 'shelter' },
  { text: 'my parents will not let me come home tonight', expected: 'shelter' },

  // housing
  { text: 'the house owner will not give me the room after seeing me', expected: 'housing' },
  { text: 'my pg is asking me to leave by tomorrow', expected: 'housing' },
  { text: 'they want to throw me out of the flat', expected: 'housing' },
  { text: 'can my landlord refuse me because i am trans', expected: 'housing' },
  { text: 'i paid the deposit and now he says no', expected: 'housing' },
  { text: 'the neighbours want me removed from the building', expected: 'housing' },
  { text: 'rent agreement refused because of my identity', expected: 'housing' },

  // healthcare
  { text: 'the doctor would not examine me', expected: 'healthcare' },
  { text: 'they refused surgery when they saw my id', expected: 'healthcare' },
  { text: 'the government hospital turned me away', expected: 'healthcare' },
  { text: 'can a hospital refuse emergency treatment', expected: 'healthcare' },
  { text: 'my hormones were stopped at the pharmacy', expected: 'healthcare' },
  { text: 'the insurance claim was denied', expected: 'healthcare' },
  { text: 'i was asked to leave the ward', expected: 'healthcare' },

  // thrown out
  { text: 'my family has told me to leave by tonight', expected: 'thrown-out' },
  { text: 'i came out and now i have to leave the house', expected: 'thrown-out' },
  { text: 'my mother says i should not live here anymore', expected: 'thrown-out' },
  { text: 'i am staying at a friends place after being thrown out', expected: 'thrown-out' },
  { text: 'home is not safe for me anymore because of my identity', expected: 'thrown-out' },
  { text: 'they took my key and told me not to return', expected: 'thrown-out' },
  { text: 'i have been disowned by my parents', expected: 'thrown-out' },

  // minor alone
  { text: 'i am seventeen and nobody is with me', expected: 'minor-alone' },
  { text: 'i am not eighteen and i am alone at the platform', expected: 'minor-alone' },
  { text: 'is there a helpline for a child who ran away', expected: 'minor-alone' },
  { text: 'i am in ninth class and i have left home', expected: 'minor-alone' },
  { text: 'i am a teenager sleeping at the bus stand', expected: 'minor-alone' },
  { text: 'i need a safe place and i am under age', expected: 'minor-alone' },
  { text: 'my parents are gone and i am sixteen', expected: 'minor-alone' },

  // forced begging
  { text: 'a woman takes the money i collect and beats me', expected: 'forced-begging' },
  { text: 'i am made to sit outside the station and beg', expected: 'forced-begging' },
  { text: 'they will not let me keep my wages', expected: 'forced-begging' },
  { text: 'i am not allowed to leave the place they keep me', expected: 'forced-begging' },
  { text: 'someone brought me here and took my phone', expected: 'forced-begging' },
  { text: 'i am being forced to work for no money', expected: 'forced-begging' },
  { text: 'my earnings go to the person who runs the group', expected: 'forced-begging' },

  // violence
  { text: 'my partner hit me and i have marks', expected: 'violence' },
  { text: 'some men beat my friend because of how he looks', expected: 'violence' },
  { text: 'i was attacked outside my house', expected: 'violence' },
  { text: 'my father burned my hand', expected: 'violence' },
  { text: 'someone tried to strangle me', expected: 'violence' },
  { text: 'i was sexually assaulted by a relative', expected: 'violence' },
  { text: 'they are threatening to hurt me if i speak', expected: 'violence' },

  // mental health
  { text: 'i have been thinking about killing myself', expected: 'mental-health' },
  { text: 'i feel like there is no hope left', expected: 'mental-health' },
  { text: 'i cannot face another day', expected: 'mental-health' },
  { text: 'i have been self harming for weeks', expected: 'mental-health' },
  { text: 'i am having thoughts of ending my life', expected: 'mental-health' },
  { text: 'i feel completely worthless and alone', expected: 'mental-health' },
  { text: 'i am afraid i will hurt myself tonight', expected: 'mental-health' },

  // hiv
  { text: 'the hospital refused my operation because of my hiv report', expected: 'hiv-status' },
  { text: 'the staff told my neighbour about my status', expected: 'hiv-status' },
  { text: 'i am not getting my art tablets', expected: 'hiv-status' },
  { text: 'can they tell my company about my test', expected: 'hiv-status' },
  { text: 'the clinic asked me to pay extra', expected: 'hiv-status' },
  { text: 'my medicine was stopped at the government centre', expected: 'hiv-status' },
  { text: 'the doctor disclosed my result', expected: 'hiv-status' },

  // online abuse
  { text: 'my ex is sharing my video', expected: 'online-abuse' },
  { text: 'someone made a fake account with my pictures', expected: 'online-abuse' },
  { text: 'they are demanding money or they will post my photos', expected: 'online-abuse' },
  { text: 'my images are circulating on telegram', expected: 'online-abuse' },
  { text: 'a stranger is threatening me online', expected: 'online-abuse' },
  { text: 'my nudes are being shared', expected: 'online-abuse' },
  { text: 'someone is messaging my family with my pictures', expected: 'online-abuse' },

  // outing
  { text: 'my cousin shared my identity with everyone', expected: 'outing' },
  { text: 'my employer was told without my permission', expected: 'outing' },
  { text: 'my old name is being shared in a group', expected: 'outing' },
  { text: 'the whole hostel knows because of one person', expected: 'outing' },
  { text: 'my neighbour announced it to the building', expected: 'outing' },
  { text: 'someone posted about me online', expected: 'outing' },
  { text: 'my school told the other parents', expected: 'outing' },

  // banking
  { text: 'the bank will not let me open a savings account', expected: 'banking' },
  { text: 'my kyc is stuck because of my name change', expected: 'banking' },
  { text: 'the manager refused my documents', expected: 'banking' },
  { text: 'my loan was denied without a reason', expected: 'banking' },
  { text: 'the account is frozen after my name change', expected: 'banking' },
  { text: 'they asked me for a guarantor to give me an account', expected: 'banking' },
  { text: 'my insurance refused to add me', expected: 'banking' },

  // travel id
  { text: 'the hotel would not let me check in with my id', expected: 'travel-id' },
  { text: 'the lodge refused a room for me and my partner', expected: 'travel-id' },
  { text: 'the guard stopped me at the airport gate', expected: 'travel-id' },
  { text: 'the bus staff asked me to leave', expected: 'travel-id' },
  { text: 'the hostel will not allow a trans woman', expected: 'travel-id' },
  { text: 'the booking was cancelled at the desk', expected: 'travel-id' },
  { text: 'the cab refused the ride after seeing me', expected: 'travel-id' },

  // detention
  { text: 'i have been kept at the police station all night', expected: 'detention' },
  { text: 'they picked me up and will not say why', expected: 'detention' },
  { text: 'nobody is telling me where my friend is', expected: 'detention' },
  { text: 'i have not seen a magistrate', expected: 'detention' },
  { text: 'they took my phone in custody', expected: 'detention' },
  { text: 'i am locked up and cannot call anyone', expected: 'detention' },
  { text: 'my family had me detained', expected: 'detention' },

  // adoption
  { text: 'the adoption agency will not take our application', expected: 'adoption' },
  { text: 'can a trans person adopt in india', expected: 'adoption' },
  { text: 'the orphanage refused us as a couple', expected: 'adoption' },
  { text: 'the social worker rejected our home', expected: 'adoption' },
  { text: 'we were told single people cannot adopt', expected: 'adoption' },
  { text: 'they asked about our sexual orientation', expected: 'adoption' },
  { text: 'our application was rejected because we are queer', expected: 'adoption' },

  // public place
  { text: 'the cafe refused to serve us', expected: 'public-place' },
  { text: 'the salon would not cut my hair', expected: 'public-place' },
  { text: 'they stopped me at the mall gate', expected: 'public-place' },
  { text: 'the shop said we do not serve your kind', expected: 'public-place' },
  { text: 'the gym cancelled my membership', expected: 'public-place' },
  { text: 'i was told to leave the restaurant', expected: 'public-place' },
  { text: 'the temple guard pushed me', expected: 'public-place' },

  // school
  { text: 'the school will not give me admission', expected: 'school' },
  { text: 'my teacher humiliated me in front of the class', expected: 'school' },
  { text: 'my classmates are harassing me for being trans', expected: 'school' },
  { text: 'the college is not giving my certificate', expected: 'school' },
  { text: 'the principal told me to leave', expected: 'school' },
  { text: 'i am being bullied in the hostel', expected: 'school' },
  { text: 'they stopped me from using the bathroom', expected: 'school' },

  // workplace
  { text: 'my company fired me after i transitioned', expected: 'workplace' },
  { text: 'my manager is harassing me', expected: 'workplace' },
  { text: 'i did not get the job after they saw my id', expected: 'workplace' },
  { text: 'my hours were reduced after i complained', expected: 'workplace' },
  { text: 'my salary has been held back', expected: 'workplace' },
  { text: 'they forced me to resign', expected: 'workplace' },
  { text: 'colleagues are making my work impossible', expected: 'workplace' },

  // police
  { text: 'the police will not write my complaint', expected: 'police' },
  { text: 'the officer asked me for money', expected: 'police' },
  { text: 'my fir was refused at the thana', expected: 'police' },
  { text: 'the police are not helping me', expected: 'police' },
  { text: 'the constable told me to come back later', expected: 'police' },
  { text: 'they are threatening me instead of the person who hurt me', expected: 'police' },
  { text: 'the police station refused to take my written complaint', expected: 'police' },

  // couple
  { text: 'my girlfriend and i want to live together', expected: 'couple' },
  { text: 'our families are threatening to separate us', expected: 'couple' },
  { text: 'my parents want me to marry someone else', expected: 'couple' },
  { text: 'her father has locked her in the house', expected: 'couple' },
  { text: 'we are two men and the police came to our house', expected: 'couple' },
  { text: 'my partner cannot visit me in the hospital', expected: 'couple' },
  { text: 'we are adults but they say our relationship is illegal', expected: 'couple' },
];
