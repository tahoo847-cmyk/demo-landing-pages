// Centralized site content. Articles and studies are illustrative placeholders
// until the client supplies final copy.

const img = (id, w = 1600) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`

export const images = {
  grapefruit: (w) => img('1577234286642-fc512a5f8f11', w),
  bibleHand: (w) => img('1504052434569-70ad5836ab65', w),
  glowBook: (w) => img('1519791883288-dc8bd696e667', w),
  studyGroup: (w) => img('1529070538774-1843cb3265df', w),
  garden: (w) => img('1563714193017-5a5fb60bc02b', w),
  pen: (w) => img('1455390582262-044cdead277a', w),
  library: (w) => img('1481627834876-b7833e8f5570', w),
  reader: (w) => img('1491841550275-ad7854e35ca6', w),
  horizon: (w) => img('1490730141103-6cac27aaab94', w),
  // Stock placeholder — replace with Grace's real portrait before launch.
  founder: (w) => img('1508214751196-bcfd4ca60f91', w),
}

export const site = {
  name: 'The Sugar-Free Christian',
  founder: 'Savanah Galloway',
  description:
    "Articles, theological teaching and Bible studies that communicate the difficult truths of Scripture and the extraordinary sweetness of God's grace.",
  verse: { text: 'Oh, taste and see that the Lord is good!', ref: 'Psalm 34:8' },
}

export const nav = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Explore Topics', to: '/topics' },
  { label: 'Articles', to: '/articles' },
  { label: 'Bible Studies', to: '/bible-studies' },
  { label: 'Contact', to: '/contact' },
]

export const topics = [
  {
    slug: 'the-gospel',
    verse: '1 Corinthians 15:3–4',
    title: 'The Gospel',
    description:
      'The good news of what God has done in Christ, and why it only sounds like good news once we hear the bad.',
    intro:
      'The gospel is not advice to follow but news to believe: the holy God has acted in history, through the life, death and resurrection of Jesus Christ, to rescue sinners.',
  },
  {
    slug: 'salvation',
    verse: 'Ephesians 2:8–9',
    title: 'Salvation',
    description:
      'How a holy God justifies the ungodly by grace alone, through faith alone, in Christ alone.',
    intro:
      'Salvation is the work of God from first to last: chosen by the Father, redeemed by the Son and made alive by the Spirit.',
  },
  {
    slug: 'sin-and-repentance',
    verse: '1 John 1:9',
    title: 'Sin & Repentance',
    description:
      'Naming sin honestly, and turning from it toward the only One who can forgive it.',
    intro:
      'We cannot treasure a cure for a disease we refuse to name. Scripture speaks plainly about sin so that it can speak powerfully about mercy.',
  },
  {
    slug: 'attributes-of-god',
    verse: 'Isaiah 6:3',
    title: 'Attributes of God',
    description:
      'Holiness, justice, love and sovereignty: knowing God as He has revealed Himself, not as we would prefer Him.',
    intro:
      'Every error in the Christian life eventually traces back to a small view of God. Studying His attributes restores the proportions.',
  },
  {
    slug: 'the-trinity',
    verse: 'Matthew 28:19',
    title: 'The Trinity',
    description:
      'One God in three persons, Father, Son and Holy Spirit, and why it matters for every page of Scripture.',
    intro:
      'The Trinity is not an abstract puzzle at the edge of the faith. It is the shape of the God who saves.',
  },
  {
    slug: 'apologetics',
    verse: '1 Peter 3:15',
    title: 'Apologetics',
    description:
      'Giving a reasoned answer for the hope within you, with gentleness, respect and conviction.',
    intro:
      'Apologetics is not about winning arguments. It is about removing obstacles so that people can see Christ clearly.',
  },
]

export const articles = [
  {
    slug: 'what-is-the-gospel',
    title: 'What Is the Gospel?',
    topic: 'the-gospel',
    readTime: 8,
    image: images.bibleHand,
    alt: 'Hands holding an open Bible',
    excerpt:
      'Before the good news can be good, we have to understand the bad news it answers. A plain walk through the message at the centre of Christianity.',
    body: [
      { type: 'p', text: 'Ask ten churchgoers to define the gospel and you may hear ten different answers: be a better person, find your purpose, invite Jesus into your heart. Each contains a fragment of something true, yet none of them captures the message the apostles proclaimed.' },
      { type: 'p', text: 'Paul summarises it with striking economy: Christ died for our sins in accordance with the Scriptures, He was buried, and He was raised on the third day. The gospel is news, an announcement of something God has done, not a programme of self-improvement.' },
      { type: 'quote', text: 'For I delivered to you as of first importance what I also received: that Christ died for our sins in accordance with the Scriptures.', cite: '1 Corinthians 15:3' },
      { type: 'h2', text: 'The bad news comes first' },
      { type: 'p', text: 'The gospel begins with God, the holy Creator who made us for Himself. It continues with us: people who have exchanged the glory of God for lesser things. Sin is not merely a mistake or a wound; it is rebellion against the One to whom we owe everything, and it leaves us guilty before a just Judge.' },
      { type: 'p', text: 'This is the bitter part of the fruit, and it is tempting to skip it. But without it the cross becomes an inexplicable tragedy rather than the place where justice and mercy meet.' },
      { type: 'h2', text: 'The good news is a Person' },
      { type: 'p', text: 'Into this condition God sent His Son. Jesus lived the obedient life we have not lived, died the death our sin deserved, and rose again, vindicated by the Father. All who turn from sin and trust in Him are forgiven, declared righteous and adopted into God\'s family.' },
      { type: 'p', text: 'That is the gospel: not what we must achieve for God, but what God has accomplished for us in Christ. It calls for a response of repentance and faith, but it rests entirely on His finished work.' },
    ],
  },
  {
    slug: 'why-did-jesus-have-to-die',
    title: 'Why Did Jesus Have to Die?',
    topic: 'salvation',
    readTime: 10,
    image: images.horizon,
    alt: 'A lone figure standing on still water beneath a vivid sunrise',
    excerpt:
      'If God is loving, why not simply forgive? The cross answers that question by revealing both the seriousness of sin and the depth of divine love.',
    body: [
      { type: 'p', text: 'It is one of the most honest questions anyone can ask. If God is all-powerful and all-loving, why could He not simply declare us forgiven? Why the cross, with all its horror?' },
      { type: 'p', text: 'The answer lies in who God is. He is not only loving but also just. A judge who waved away every crime would not be merciful; he would be corrupt. God cannot pretend that sin does not matter, because He cannot deny Himself.' },
      { type: 'quote', text: 'He was pierced for our transgressions; he was crushed for our iniquities; upon him was the chastisement that brought us peace.', cite: 'Isaiah 53:5' },
      { type: 'h2', text: 'Justice satisfied, not set aside' },
      { type: 'p', text: 'At the cross, God did not lower His standard; He fulfilled it. Christ stood in the place of sinners and bore the penalty their sin deserved. Theologians call this penal substitution, and it sits at the heart of the New Testament\'s explanation of the cross.' },
      { type: 'p', text: 'This is why Paul can say that God is both just and the justifier of the one who has faith in Jesus. Mercy does not come at the expense of justice; it comes through it.' },
      { type: 'h2', text: 'Love at its costliest' },
      { type: 'p', text: 'The cross is also the clearest demonstration of God\'s love. God shows His love for us in that while we were still sinners, Christ died for us. Love that costs nothing proves little. The death of the Son proves everything.' },
    ],
  },
  {
    slug: 'understanding-gods-grace',
    title: "Understanding God's Grace",
    topic: 'attributes-of-god',
    readTime: 7,
    image: images.garden,
    alt: 'A brick path leading through a sunlit garden archway',
    excerpt:
      'Grace is not God lowering the bar. It is God giving what we could never earn to people who deserved the opposite.',
    body: [
      { type: 'p', text: 'We use the word grace loosely: a grace period on a bill, a graceful dancer, saying grace before a meal. In Scripture the word carries far more weight. Grace is the undeserved favour of God shown to people who have earned His judgment.' },
      { type: 'p', text: 'That last clause matters. Grace is not simply kindness toward the neutral. It is kindness toward enemies, and that is what makes it astonishing.' },
      { type: 'quote', text: 'For by grace you have been saved through faith. And this is not your own doing; it is the gift of God.', cite: 'Ephesians 2:8' },
      { type: 'h2', text: 'Why grace feels sweet' },
      { type: 'p', text: 'Grace tastes sweetest to those who have understood how bitter their condition was. When we minimise sin, we inevitably minimise grace. When we see our need clearly, grace stops being a theological term and becomes the most precious reality we know.' },
      { type: 'h2', text: 'Grace that changes us' },
      { type: 'p', text: 'Grace does not leave us where it finds us. The same grace that pardons also trains us to renounce ungodliness and to live self-controlled, upright and godly lives. It is not a licence to sin but the power to walk in newness of life.' },
    ],
  },
  {
    slug: 'what-is-repentance',
    title: 'What Is Repentance, Really?',
    topic: 'sin-and-repentance',
    readTime: 6,
    image: images.pen,
    alt: 'A fountain pen writing on lined paper',
    excerpt:
      'Repentance is more than regret. It is a change of mind, heart and direction that turns away from sin and toward God.',
    body: [
      { type: 'p', text: 'Regret looks backward and feels bad. Repentance looks upward and turns around. The difference is the difference between Judas and Peter: both grieved their failure, but only one returned to Christ.' },
      { type: 'quote', text: 'For godly grief produces a repentance that leads to salvation without regret, whereas worldly grief produces death.', cite: '2 Corinthians 7:10' },
      { type: 'h2', text: 'A lifelong posture' },
      { type: 'p', text: 'Repentance is not a single doorway we pass through once and forget. The Christian life is marked by ongoing repentance, a daily turning from sin that flows from the assurance that we are already forgiven in Christ.' },
      { type: 'p', text: 'Far from being gloomy, this is freeing. We no longer need to hide or excuse our sin, because the One we confess it to has already dealt with it at the cross.' },
    ],
  },
  {
    slug: 'one-god-three-persons',
    title: 'One God, Three Persons',
    topic: 'the-trinity',
    readTime: 9,
    image: images.glowBook,
    alt: 'An open book glowing with warm light',
    excerpt:
      'The doctrine of the Trinity can sound abstract, yet it is the foundation of how God saves: the Father sends, the Son redeems, the Spirit applies.',
    body: [
      { type: 'p', text: 'Christians confess that there is one God, eternally existing in three persons: the Father, the Son and the Holy Spirit. Each person is fully God, yet there are not three gods but one.' },
      { type: 'p', text: 'The word Trinity does not appear in Scripture, but the reality it names is everywhere. Jesus commands His disciples to baptise in the name, singular, of the Father and of the Son and of the Holy Spirit.' },
      { type: 'quote', text: 'Go therefore and make disciples of all nations, baptizing them in the name of the Father and of the Son and of the Holy Spirit.', cite: 'Matthew 28:19' },
      { type: 'h2', text: 'Why it matters' },
      { type: 'p', text: 'Without the Trinity, the gospel unravels. Only God can save, yet the Son can stand in our place before the Father, and the Spirit can unite us to Him. Salvation is the shared work of the triune God.' },
    ],
  },
  {
    slug: 'can-we-trust-the-bible',
    title: 'Can We Trust the Bible?',
    topic: 'apologetics',
    readTime: 8,
    image: images.library,
    alt: 'Tall shelves of old books lit by hanging bulbs',
    excerpt:
      'A careful look at why Christians believe Scripture is reliable, coherent and, ultimately, the very Word of God.',
    body: [
      { type: 'p', text: 'Everything we believe about Christ we learn from the Bible, so the question of its trustworthiness is not a side issue. It is foundational.' },
      { type: 'p', text: 'Historically, the New Testament is attested by a wealth of early manuscripts, far more than most works of ancient literature. Internally, sixty-six books written across many centuries tell one coherent story of creation, fall, redemption and restoration.' },
      { type: 'quote', text: 'All Scripture is breathed out by God and profitable for teaching, for reproof, for correction, and for training in righteousness.', cite: '2 Timothy 3:16' },
      { type: 'h2', text: 'The testimony of Christ' },
      { type: 'p', text: 'Ultimately, Christians trust the Scriptures because Jesus did. He treated the Old Testament as the authoritative Word of God and commissioned His apostles to bear witness to Him. To trust Christ is to trust the book He trusted.' },
    ],
  },
]

export const studies = [
  {
    slug: 'romans-3-none-righteous',
    title: 'Romans 3: None Is Righteous',
    topic: 'sin-and-repentance',
    readTime: 25,
    passage: 'Romans 3:9–26',
    image: images.studyGroup,
    alt: 'A group reading open Bibles together',
    excerpt:
      "Paul's devastating diagnosis of the human condition, and the breathtaking turn of \"But now\" that follows it.",
    body: [
      { type: 'p', text: 'Read Romans 3:9–26 slowly, ideally twice. Notice how Paul builds his case: a chain of Old Testament quotations that leaves no one standing on their own merit.' },
      { type: 'h2', text: 'Observe' },
      { type: 'p', text: 'List every phrase Paul uses to describe humanity in verses 10–18. Which parts of the person are mentioned: mind, mouth, feet, eyes? What does this suggest about the extent of sin?' },
      { type: 'quote', text: 'None is righteous, no, not one.', cite: 'Romans 3:10' },
      { type: 'h2', text: 'Interpret' },
      { type: 'p', text: 'Verse 21 pivots with two words: "But now." What has changed? Trace how Paul describes the righteousness of God that comes through faith in Jesus Christ, and how God remains just while justifying sinners.' },
      { type: 'h2', text: 'Reflect' },
      { type: 'p', text: 'Where are you tempted to measure yourself against others rather than against God\'s holiness? How does the diagnosis of verses 10–18 make the remedy of verses 21–26 more precious to you?' },
    ],
  },
  {
    slug: 'isaiah-53-the-suffering-servant',
    title: 'Isaiah 53: The Suffering Servant',
    topic: 'the-gospel',
    readTime: 30,
    passage: 'Isaiah 52:13–53:12',
    image: images.reader,
    alt: 'Silhouette of a person reading beneath a sunset sky',
    excerpt:
      'Seven centuries before the cross, Isaiah described a Servant who would be crushed for the sins of others.',
    body: [
      { type: 'p', text: 'Begin by reading the full passage from Isaiah 52:13 to 53:12. It is one of the most quoted Old Testament texts in the New Testament.' },
      { type: 'h2', text: 'Observe' },
      { type: 'p', text: 'Mark every time the passage uses the words "our," "we" or "us." Then mark every time it refers to "he" or "him." What exchange is taking place between the two?' },
      { type: 'quote', text: 'All we like sheep have gone astray; we have turned—every one—to his own way; and the Lord has laid on him the iniquity of us all.', cite: 'Isaiah 53:6' },
      { type: 'h2', text: 'Interpret' },
      { type: 'p', text: 'Read Acts 8:26–35. How does Philip use this passage to explain the gospel? Why is it significant that the Servant\'s suffering is described as the will of the Lord?' },
      { type: 'h2', text: 'Reflect' },
      { type: 'p', text: 'Spend time in prayer thanking Christ for specific sins He carried. Let the substitution of this chapter become personal.' },
    ],
  },
  {
    slug: 'ephesians-2-dead-then-alive',
    title: 'Ephesians 2: Dead, Then Alive',
    topic: 'salvation',
    readTime: 20,
    passage: 'Ephesians 2:1–10',
    image: images.bibleHand,
    alt: 'Hands holding an open Bible',
    excerpt:
      'From spiritual death to resurrection life: a study of what God does in salvation, and why none of it is our own doing.',
    body: [
      { type: 'p', text: 'Ephesians 2:1–10 moves from the darkest description of our natural state to one of the brightest declarations of grace in Scripture.' },
      { type: 'h2', text: 'Observe' },
      { type: 'p', text: 'Divide the passage into two halves: verses 1–3 and verses 4–10. Who is the main actor in each half? What words describe our condition, and what words describe God\'s action?' },
      { type: 'quote', text: 'But God, being rich in mercy, because of the great love with which he loved us, even when we were dead in our trespasses, made us alive together with Christ.', cite: 'Ephesians 2:4–5' },
      { type: 'h2', text: 'Interpret' },
      { type: 'p', text: 'If we were dead, what could we contribute to our own salvation? How does verse 10 show that good works are the fruit of salvation rather than its root?' },
      { type: 'h2', text: 'Reflect' },
      { type: 'p', text: 'How would your daily life change if you truly believed that your standing before God rests entirely on His mercy and not on your performance?' },
    ],
  },
]

export const featuredSlugs = ['what-is-the-gospel', 'why-did-jesus-have-to-die', 'understanding-gods-grace']

export const getTopic = (slug) => topics.find((t) => t.slug === slug)
export const getArticle = (slug) => articles.find((a) => a.slug === slug)
export const getStudy = (slug) => studies.find((s) => s.slug === slug)
export const contentForTopic = (slug) => [
  ...articles.filter((a) => a.topic === slug).map((a) => ({ ...a, kind: 'articles' })),
  ...studies.filter((s) => s.topic === slug).map((s) => ({ ...s, kind: 'bible-studies' })),
]
