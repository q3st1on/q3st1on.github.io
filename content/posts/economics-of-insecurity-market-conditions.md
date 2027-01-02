+++
date = '2026-12-28T23:15:31+08:00'
modified = '2027-01-02T17:47:25+08:00'
draft = false
tags = ['draft','ai','economics','australia']
title = 'An unfortunate change in market conditions'
description = "AI is collapsing the cost of compromise, and Australian businesses are suffering from it."
series = ['economics-of-insecurity']
+++

Australia has had a rather interesting December. Organisations across states, sectors and scales have announced breaches, with headline acts from Woolworths, Australia Post, David Jones and Monash IVF pushing the country's poor cybersecurity up the agenda to National Cabinet.[^abc-december-cyberattacks] There has been some catastrophising, particularly around a wave of distributed denial-of-service (DDoS) attacks on banking services that many mistook for compromises, but it seems uncontroversial to make a broad generalisation: Australia has been thoroughly pwned.[^pm-press-conf]

Between responding to attacks at my job on an Australian security team, I have been thinking about what has actually changed. There appears to have been a fundamental shift in the threat landscape, yet we're rarely surprised by the details of any individual attack.

Much of the discussion around artificial intelligence (AI) and cybersecurity has concerned what the latest large language models (LLMs) are technically capable of. I think the more interesting question is what they have done to the economics of cybercrime. A model need not match the capabilities of a skilled attacker, or even be particularly good at hacking in its own right, to change which organisations it makes economic sense to attack. It just needs to make better use of the attacker's time.

This article is an attempt to explain some of the change in Australia's threat landscape through that mechanism, and a collection of my thoughts on what this means for security going forward.

## The economics of getting hacked

Consider the decision of a financially motivated attacker to pursue a particular organisation. Assuming an unsuccessful compromise yields no financial return, we can express their expected profit fairly simply:

$$
E(\pi) = p_s E(R \mid S) - C
$$

where:

- $p_s$ is the probability of successfully compromising the target, given an attempt.
- $S$ is the event of a successful compromise.
- $E(R \mid S)$ is the expected financial return given a successful compromise.
- $C$ is the expected cost attributable to the attempt, including the expected costs of monetisation and, where relevant, the costs of developing and maintaining tooling.

For the purposes of this decision, a target must offer the prospect of a return sufficient to justify those costs. In this simplified model, assuming $p_s > 0$, that means:

$$
E(R \mid S) > \frac{C}{p_s}
$$

An attacker, not yet knowing whether they will succeed or what their eventual proceeds might be, must work from estimates of these quantities. The uncertainty in those estimates may lead them to require a considerable margin of expected profit before an attack is considered worthwhile. Given finite resources and a multitude of prospective targets, they are also incentivised to prioritise those offering the greatest expected profit relative to the resources they would need to commit.

Historically, a significant component of the cost of a targeted attack has been skilled labour. This is analogous to costs in the information technology (IT) and cybersecurity industries: experienced practitioners are expensive in part because their time is scarce and in demand. This scarcity is reflected in a 2025 Jobs and Skills Australia publication[^jobs-skills-au-migrants] identifying national shortages in several cybersecurity occupations. In penetration testing, the cost of running the tooling is generally far smaller than the cost of skilled labour.

Let us separate the labour (time) component of the cost, $C_t$, from the other costs, $C_o$. If an attacker requires an expected $\tau$ hours of skilled labour per target, at a direct hourly labour cost of $w$, then:

$$
C = C_t + C_o = w\tau + C_o
$$

Aside from its direct cost, the availability of skilled labour places a hard constraint on the amount of work that can be undertaken. Suppose several prospective targets are similarly difficult to compromise and require a comparable amount of skilled labour, but differ considerably in their expected reward. Even if attacking every one of them would be profitable in isolation, a group with enough labour to pursue only a handful will have to prioritise. Spending scarce time investigating a relatively unremunerative organisation means forgoing greater profits elsewhere. For an organisation that promises little in the way of a return, this opportunity cost, as much as the direct cost of attacking it, may have afforded a degree of protection.

Reducing the human time required per attempt can both reduce the direct labour cost of an attack and free capacity to pursue organisations that did not previously justify the commitment of resources. Increasing the probability of successful compromise would also alter the incentives facing attackers, as would changes in the size and composition of the cybercrime workforce, but a sufficient improvement in labour productivity alone could materially alter the distribution of targets pursued by financially motivated attackers.

For a simple illustration, suppose the original labour cost of an attempt is \$400, other costs amount to \$100, and the probability of a successful compromise is 50%. The graph below shows changes in the break-even return required from a target as the amount of human labour needed falls. All other costs and the probability of success are held constant.

```vega-lite
{
  "description": "Illustrative effect of reducing labour requirements on the minimum return given successful compromise.",
  "width": "container",
  "height": 110,
  "params": [
    {
      "name": "labourReduction",
      "value": 50,
      "bind": {
        "input": "range",
        "min": 0,
        "max": 95,
        "step": 5,
        "name": "Reduction in labour required (%) "
      }
    }
  ],
  "data": {
    "values": [
      {
        "Scenario": "Original",
        "Original": true
      },
      {
        "Scenario": "After reduction",
        "Original": false
      }
    ]
  },
  "transform": [
    {
      "calculate": "datum.Original ? 400 : 400 * (1 - labourReduction / 100)",
      "as": "Labour cost"
    },
    {
      "calculate": "datum[\"Labour cost\"] + 100",
      "as": "Total cost"
    },
    {
      "calculate": "datum[\"Total cost\"] / 0.5",
      "as": "Minimum reward"
    },
    {
      "calculate": "format(datum[\"Minimum reward\"], \"$,.0f\")",
      "as": "Reward label"
    }
  ],
  "encoding": {
    "y": {
      "field": "Scenario",
      "type": "nominal",
      "sort": [
        "Original",
        "After reduction"
      ],
      "title": null
    },
    "x": {
      "field": "Minimum reward",
      "type": "quantitative",
      "title": "Break-even return given success",
      "axis": {
        "format": "$,.0f",
        "tickCount": 4
      },
      "scale": {
        "domain": [
          0,
          1200
        ]
      }
    }
  },
  "layer": [
    {
      "mark": {
        "type": "bar",
        "size": 32,
        "cornerRadiusEnd": 3
      },
      "encoding": {
        "color": {
          "field": "Scenario",
          "type": "nominal",
          "sort": [
            "Original",
            "After reduction"
          ],
          "legend": null
        },
        "tooltip": [
          {
            "field": "Scenario",
            "type": "nominal"
          },
          {
            "field": "Labour cost",
            "type": "quantitative",
            "format": "$,.0f"
          },
          {
            "field": "Total cost",
            "type": "quantitative",
            "format": "$,.0f"
          },
          {
            "field": "Minimum reward",
            "type": "quantitative",
            "format": "$,.0f"
          }
        ]
      }
    },
    {
      "mark": {
        "type": "text",
        "align": "left",
        "baseline": "middle",
        "dx": 6,
        "fontSize": 11
      },
      "encoding": {
        "text": {
          "field": "Reward label",
          "type": "nominal"
        }
      }
    }
  ]
}
```

*Figure 1. An illustrative change in the minimum economically viable return. The figures are hypothetical and do not account for a required profit margin or additional opportunity cost.*

## Surplus offensive capacity

Having access to a capable model and having engineered an effective agent around one are very different propositions. In the ARTEMIS study,[^artemis-study] professional penetration testers outperformed several major general-purpose agent scaffolds (the software through which models use tools and interact with their environment), whilst the researchers' purpose-built scaffold outperformed all but one of the testers.

The Australian Signals Directorate (ASD), in its account of recent Australian intrusions,[^asd-dec] found that human operators remained involved at key points, whilst some work previously requiring several skilled operators was being performed concurrently by automated systems. Google's threat intelligence team[^gtig-ai-attacks] has likewise observed criminals employing reusable agentic frameworks.

The skilled labour involved in developing these frameworks is effectively a capital investment. A framework costing $F$ to develop incurs an average development cost of $F/n$ across $n$ attempted intrusions. Increased throughput allows that expenditure to be amortised across a greater number of attacks. Once development costs have been incurred, the decision to pursue an additional target depends only on its prospective costs and returns.

The costs of inference at a given level of model capability are also falling,[^stanford-ai-index] suggesting the already small operational costs of using LLM-based tools will fall too.

An attack requiring fifteen minutes of human involvement rather than four hours represents, all else being equal, a sixteenfold improvement in skilled labour productivity. That improvement does not require the LLM to be as capable as the human directing it.

### More attackers, or more attacks?

I see three potential mechanisms behind recent changes: an increase in the probability of success, $p_s$, an improvement in the productivity of existing attackers, and an increase in the number of attackers. All three could increase the number of successful compromises, but an improvement in labour productivity should produce an observable reduction in the human time required to accomplish comparable tasks.

Hack The Box's analysis of its NeuroGrid capture-the-flag (CTF) competition[^htb-neurogrid-ctf] found that AI-assisted teams completed challenges about 1.4 times as fast across all solving teams and 4.1 times as fast amongst the top 5%. Whilst the study was not randomised and measured elapsed rather than hands-on time, the observed differences are consistent with considerable productivity gains, particularly amongst the best-performing teams.

Evidence from RAND Europe's randomised human uplift study[^rand-human-uplift] is more mixed. The researchers found little conclusive improvement in either speed or full attack-chain completion. There were some indications of benefits for novices undertaking simpler tasks, though those findings did not reach statistical significance.

The ASD observations are particularly valuable because they describe both an acceleration in the progression of actual intrusions and the continued involvement of human operators. This is consistent with an improvement in skilled labour productivity rather than the wholesale replacement of human operators.

The available evidence is consistent with all three mechanisms to varying degrees, but their relative contributions remain unclear.

### What is becoming cheaper?

The distinction between traditional automated exploitation and LLM-assisted attacks is largely one of adaptability.

Commodity exploitation benefits from predictable environments. Investigating applications behind intermediary services, accounting for deployment-specific differences, and understanding an unfamiliar internal network have historically required substantial adaptability and thus more human involvement.

LLMs make portions of this adaptive work amenable to automation, both before and after initial compromise. Consequently, the protection afforded by being an inconvenient but not impossible target may be diminishing.

### Access at wholesale prices

The market for initial access, in which criminals sell access to compromised organisations, provides some insight into changes in the economics of compromise. Chainalysis, citing Darkweb IQ, reports a 69% decline in the average price of access between the first quarter of 2023 and the first quarter of 2026, accompanied by substantial growth in the volume offered during much of 2025.[^chainalysis-payments] Both are consistent with declining production costs.

Monetising access has historically presented its own economic challenges. Herley and Florêncio[^ms-crime-market] observed that underground markets were often dominated by goods that were difficult to monetise, whilst van Wegberg et al.[^commodity-cybercrime] found that cash-out services generated the greatest revenues amongst the business-to-business categories in digital crime markets examined.

Given the relative economic and technical complexities of the work undertaken by initial access brokers and their customers, it seems plausible that the productivity gains afforded by LLMs were realised at different rates across the two industries. An oversupply of access may have been a temporary consequence of such a disparity.

Interestingly, the volume of privately offered access grew considerably during the first half of 2025 before declining towards the end of the year.[^chainalysis-payments] ZeroFox similarly observed declines in advertised access into 2026, cautioning that these were unlikely to reflect reduced ransomware activity.[^zerofox-iab-market] Whilst changes in selling practices and law enforcement disruptions complicate interpretation of these figures, they raise the possibility, amongst other explanations, that we are seeing a market adjustment as the capacity to make use of access catches up with the capacity to obtain it.

## Newly viable targets

A nationally significant Australian company, the resources sector notwithstanding, is often fairly small in global terms. More importantly, a great many Australian businesses have historically offered fairly unremarkable returns for the time required to target them individually. In an analysis of cyberattacks against organisations in the United States, Chang et al.[^anatomy-cyberattacks] found that larger establishments were more likely to experience cyberattacks. This is consistent with attackers allocating resources according to prospective returns, favouring organisations whose size and revenues are difficult to match in our domestic market.

Smaller businesses have, of course, never been immune. Research from the Australian Institute of Criminology[^aic-ransomware-victimisation] and Coveware[^coveware-q4-2021] documents considerable ransomware victimisation amongst smaller businesses and their owners. The proliferation of ransomware-as-a-service (RaaS) offers a useful historical example of how reductions in the resources required to conduct attacks can affect the distribution of their victims. Between Sophos's 2021 and 2023 surveys, ransomware prevalence amongst organisations with 100-250 employees increased from 23% to 62%, compared with an increase from 37% to 66% across the surveyed population.[^sophos-smb][^sophos-2023]

```vega-lite
{
  "description": "Ransomware prevalence in Sophos surveys, comparing organisations with 100-250 employees and the entire surveyed population.",
  "width": "container",
  "height": 165,
  "data": {
    "values": [
      {
        "Group": "100-250 employees",
        "Year": "2021",
        "Prevalence": 0.23
      },
      {
        "Group": "100-250 employees",
        "Year": "2023",
        "Prevalence": 0.62
      },
      {
        "Group": "All respondents",
        "Year": "2021",
        "Prevalence": 0.37
      },
      {
        "Group": "All respondents",
        "Year": "2023",
        "Prevalence": 0.66
      }
    ]
  },
  "encoding": {
    "y": {
      "field": "Group",
      "type": "nominal",
      "sort": [
        "100-250 employees",
        "All respondents"
      ],
      "title": null
    },
    "yOffset": {
      "field": "Year",
      "type": "nominal",
      "sort": [
        "2021",
        "2023"
      ]
    },
    "x": {
      "field": "Prevalence",
      "type": "quantitative",
      "title": "Respondents reporting ransomware",
      "axis": {
        "format": "%"
      },
      "scale": {
        "domain": [
          0,
          0.8
        ]
      }
    }
  },
  "layer": [
    {
      "mark": {
        "type": "bar",
        "cornerRadiusEnd": 2
      },
      "encoding": {
        "color": {
          "field": "Year",
          "type": "nominal",
          "sort": [
            "2021",
            "2023"
          ],
          "legend": {
            "orient": "bottom",
            "title": null
          }
        },
        "tooltip": [
          {
            "field": "Group",
            "type": "nominal"
          },
          {
            "field": "Year",
            "type": "nominal"
          },
          {
            "field": "Prevalence",
            "type": "quantitative",
            "format": ".0%"
          }
        ]
      }
    },
    {
      "mark": {
        "type": "text",
        "align": "left",
        "baseline": "middle",
        "dx": 5,
        "fontSize": 12
      },
      "encoding": {
        "text": {
          "field": "Prevalence",
          "type": "quantitative",
          "format": ".0%"
        }
      }
    }
  ]
}
```

*Figure 2. Reported ransomware prevalence in Sophos's 2021 and 2023 surveys. These are survey respondents, not estimates for all organisations.*

Whilst these surveys do not establish causation, the narrowing gap in reported victimisation is consistent with a reduction in the resources required to conduct these attacks.

Even with the proliferation of RaaS, some work remained comparatively labour-intensive: adapting an attack to a particular organisation, navigating its environment and realising a return from the compromise. Reducing the labour involved in these tasks may make a broader range of targeted intrusions economically viable against organisations that were previously only attractive to specific criminal business models.

Roughly a third of Australian small businesses surveyed by auDA[^auda-small-business-cyber-risk] considered themselves too small to be a target. Size is a reasonable consideration in a threat model, but what constitutes a sufficiently lucrative target depends on the attacker's costs.

The ASD has indicated that most of the recent publicly reported incidents appear to be financially motivated, and that it did not assess the increase in attacks to be part of a deliberate strategy targeting Australia.[^pm-press-conf] This is consistent with a change in the economics of cybercrime broadening the range of Australian businesses worth targeting.

## A buyer's market for data

At some point, the novelty of stealing my email address each week will likely wear off.

The expected return from a compromise is not independent of the activities of other cybercriminals, and an increasing supply of stolen information may diminish the value of acquiring more of it.

A purportedly stolen Australia Post dataset[^abc-australia-post-data-sale] containing over five million records was offered for only US\$15,000. Likewise, Chainalysis' figures for 2025[^chainalysis-payments] recorded a year-on-year increase of roughly 50% in claimed ransomware victims despite an 8% decrease in tracked payments. Greater capacity to compromise organisations does not necessarily translate into greater returns.

Should supply outpace demand, some organisations may regain a degree of protection, whilst those holding particularly valuable information or directly monetisable assets become comparatively more attractive.

My suspicion, however, is that any decline in expected returns will be insufficient to offset the decline in attack costs. Demand may change too, particularly if LLMs lower the cost of analysing and correlating stolen information.

Not all means of monetisation are subject to these same pressures. Whilst an increasing supply of stolen customer information may diminish its resale value, the value to an organisation of its own continued operation is largely independent of the supply of stolen information. A supermarket's ability to distribute and sell groceries in the week before Christmas is not worth any less because several million more email addresses have become available on the dark web.

On 31 December, Woolworths estimated that its December incidents had adversely affected group sales by approximately A\$1 billion between 8 and 30 December.[^woolworths-sales-impact] Whilst lost sales are not the same as lost profit or returns to an attacker, the scale of the disruption illustrates why declining returns from the resale of information need not imply comparable declines across other means of monetisation.

## Repricing risk

The question for defenders is how changes in attackers' economics translate into changes in our own.

The Gordon-Loeb model,[^gordon-loeb-model] published in 2002, describes the economics of investing in the security of a given information set. The idea is fairly straightforward: security expenditure has a cost, but it also reduces the expected losses from a breach. At some point, additional expenditure ceases to justify the reduction in risk it affords.

Gordon and Loeb treat the threat probability, $t$, as given, whilst explicitly acknowledging that changes in its value would affect the optimal investment decision (see footnote 11 of their paper). Attacker profit provides a way of understanding how that probability changes.

{{< details summary="The economics of security investment: the Gordon-Loeb model" >}}

Let:

- $t$ be the probability of a threat arising over a given period.
- $v$ be the conditional probability of a breach given that threat, without additional security investment.
- $\delta$ be the monetary loss incurred if a breach occurs.
- $z$ be the additional security expenditure.
- $S(z,v)$ be the probability of a breach given the threat, following that expenditure.

Without additional investment, the expected loss is $tv\delta$. A risk-neutral organisation seeks to minimise the combined cost of additional security expenditure and its remaining expected loss:

$$
L(z) = z + t\delta S(z,v)
$$

Assuming $S(0,v)=v$, $S_z<0$ and $S_{zz}>0$ (security expenditure reduces the probability of a breach with diminishing marginal returns), a positive interior optimum $z^*$ satisfies:

$$
-t\delta S_z(z^*,v) = 1
$$

At this point, the marginal benefit of security expenditure is equal to its marginal cost: an additional dollar of spending avoids an additional dollar of expected loss. The optimum can instead be at zero if the marginal benefit of investment is initially too small.

Gordon and Loeb treat $t$ as given for a particular investment decision. The proposed economic model of attacker behaviour explains changes in that parameter between investment decisions, rather than establishing a broader equilibrium model in which attackers respond strategically to each additional dollar spent.

{{< /details >}}

### From profit to probability

For an organisation with internet-facing infrastructure, the probability of experiencing some form of attempted compromise in a given year was likely already close to one. That does not mean the nature or extent of the threat it faces has remained constant.

An improvement in attacker productivity can increase both the number of opportunities attackers can consider and the proportion of those opportunities that are economically viable to pursue. All else being equal, both effects increase the probability of an organisation experiencing a targeted attempt.

Consider the annual probability of experiencing an attack of a particular kind. Under a simple model in which such attempts occur independently at a given rate, doubling that rate would increase a previously 10% chance of at least one attempt to 19%, whilst a previously 50% chance would increase to 75%. The chance of experiencing the commodity exploitation that was already nearly certain would barely change.

```vega-lite
{
  "description": "Probability of at least one attempt in a given class before and after a change in the expected number of attempts.",
  "width": "container",
  "height": 280,
  "params": [
    {
      "name": "attemptMultiplier",
      "value": 2,
      "bind": {
        "input": "range",
        "min": 1,
        "max": 4,
        "step": 0.25,
        "name": "Multiplier of expected attempts "
      }
    }
  ],
  "data": {
    "sequence": {
      "start": 0,
      "stop": 1.001,
      "step": 0.01,
      "as": "Before"
    }
  },
  "transform": [
    {
      "calculate": "min(1, datum.Before)",
      "as": "Before"
    },
    {
      "calculate": "1 - pow(1 - datum.Before, attemptMultiplier)",
      "as": "After"
    },
    {
      "calculate": "datum.After - datum.Before",
      "as": "Increase"
    }
  ],
  "encoding": {
    "x": {
      "field": "Before",
      "type": "quantitative",
      "title": "Previous annual threat probability",
      "axis": {
        "format": "%"
      },
      "scale": {
        "domain": [
          0,
          1
        ]
      }
    }
  },
  "layer": [
    {
      "mark": {
        "type": "area",
        "opacity": 0.12,
        "color": "#8195a9"
      },
      "encoding": {
        "y": {
          "field": "After",
          "type": "quantitative",
          "title": "New annual threat probability",
          "axis": {
            "format": "%"
          },
          "scale": {
            "domain": [
              0,
              1
            ]
          }
        },
        "y2": {
          "field": "Before"
        }
      }
    },
    {
      "transform": [
        {
          "fold": [
            "Before",
            "After"
          ],
          "as": [
            "Scenario",
            "Probability"
          ]
        },
        {
          "calculate": "datum.Scenario === \"Before\" ? \"Unchanged frequency\" : \"Increased frequency\"",
          "as": "Scenario"
        }
      ],
      "mark": {
        "type": "line",
        "strokeWidth": 2.4
      },
      "encoding": {
        "y": {
          "field": "Probability",
          "type": "quantitative",
          "title": "New annual threat probability",
          "axis": {
            "format": "%"
          },
          "scale": {
            "domain": [
              0,
              1
            ]
          }
        },
        "color": {
          "field": "Scenario",
          "type": "nominal",
          "scale": {
            "domain": [
              "Unchanged frequency",
              "Increased frequency"
            ]
          },
          "legend": {
            "orient": "bottom",
            "title": null
          }
        },
        "strokeDash": {
          "field": "Scenario",
          "type": "nominal",
          "scale": {
            "domain": [
              "Unchanged frequency",
              "Increased frequency"
            ],
            "range": [
              [
                5,
                4
              ],
              [
                1,
                0
              ]
            ]
          },
          "legend": null
        },
        "tooltip": [
          {
            "field": "Before",
            "type": "quantitative",
            "title": "Previous probability",
            "format": ".1%"
          },
          {
            "field": "After",
            "type": "quantitative",
            "title": "New probability",
            "format": ".1%"
          },
          {
            "field": "Increase",
            "type": "quantitative",
            "title": "Absolute increase",
            "format": ".1%"
          }
        ]
      }
    }
  ]
}
```

*Figure 3. Illustrative change in the annual probability of at least one attack of a given class as the expected number of attempts of that class increases. The diagonal represents no change in frequency.*

The probability of experiencing particular kinds of adaptive, targeted intrusion can consequently increase even where the capabilities of individual attackers have not improved.

{{< details summary="Modelling the probability of a targeted attack" >}}

Consider an organisation over a fixed period. Let $\mu$ be the expected number of opportunities attackers have to consider pursuing it, whether as a prospective target or following an opportunistic compromise. The probability that a given opportunity justifies the attacker committing resources is:

$$
q=P\left(p_s E(R\mid S)-C>h\right)
$$

Here, $h$ represents the minimum expected profit necessary to commit resources, beyond costs already counted in $C$. The probability is over the differing estimates, resources and alternatives available to attackers. When considering further pursuit following an opportunistic compromise, only prospective costs and rewards are relevant, as the costs of obtaining a foothold have already been incurred.

Approximating the arrival of opportunities as a Poisson process, with independent targeting decisions and a common pursuit probability $q$, gives an expected $\mu q$ targeted attempts during the period. The probability of at least one is:

$$
t_a=1-e^{-\mu q}
$$

Reducing the labour required to consider and pursue targets can increase $\mu$ by increasing available capacity, and increase $q$ by lowering $C$. Either change increases $t_a$, all else being equal.

Suppose we are interested in a particular class of adaptive intrusion. If a proportion $G(x)$ of attempted intrusions meet or exceed some sophistication threshold $x$, then, assuming independent draws from that distribution:

$$
t_a(x)=1-e^{-\mu qG(x)}
$$

The nature of the distribution of sophistication need not be known to establish the effect of increasing attempt frequency. If the expected number of attempts in the class increases by a factor of $m$, with the relative distribution of attacks unchanged, then:

$$
\begin{aligned}
t_{\mathrm{old}} &= 1-e^{-\mu qG(x)} \\
t_{\mathrm{new}} &= 1-e^{-m\mu qG(x)} \\
&= 1-(1-t_{\mathrm{old}})^m
\end{aligned}
$$

Figure 3 illustrates the effect of increasing attempt frequency rather than estimating the extent to which it has changed in practice.

In reality, attempts are not necessarily independent, particularly where they share a common vulnerability or form part of a broader campaign.

The conditional breach probability in Gordon-Loeb concerns the probability of compromise given at least one targeted attempt during the period, rather than the probability of success of an individual attempt, $p_s$. Whilst an increase in attempt frequency could also affect this value, it is held constant in the following examples.

{{< /details >}}

{{< details summary="Why the probability of any attempted compromise tells us so little" >}}

Suppose $t_c$ and $t_a$ are the probabilities of commodity and targeted attempts, respectively, and $S_c$ and $S_a$ their respective conditional breach probabilities at a given level of security expenditure.

Assuming independent breach events, the probability of at least one breach is:

$$
B(z)=1-(1-t_c S_c)(1-t_a S_a)
$$

Assuming independent threat occurrences, the probability of any attempt is:

$$
t=1-(1-t_c)(1-t_a)
$$

When $t_c$ is close to one, increasing $t_a$ can appreciably increase the probability of a breach whilst having little effect on $t$, even if the respective conditional breach probabilities remain unchanged. The probability of experiencing *any* attempt consequently tells us very little about the change in the threat landscape.

In practice, these events may be dependent, particularly where commodity exploitation provides the foothold for a targeted intrusion.

{{< /details >}}

### Revising the budget

Returning to Gordon-Loeb, an increase in the probability of a threat makes a given reduction in vulnerability more valuable to the organisation. Holding everything else constant, this can justify greater expenditure on security.

Consider an information set with a potential loss of \$1 million and a 20% probability of compromise given at least one targeted attempt. Increasing the annual probability of such an attempt from 20% to 50% increases the expected loss before additional security expenditure from \$40,000 to \$100,000.

The graph below shows the combined cost of security expenditure and the remaining expected losses. Under these illustrative conditions, minimising that cost now requires spending approximately \$32,200 rather than \$13,900.

**Nothing about the organisation's vulnerability, the potential consequences of a breach or the effectiveness of its existing controls needs to change to warrant an increase in security spending.**

```vega-lite
{
  "description": "Illustrative Gordon-Loeb objective as security expenditure increases under annual threat probabilities of 20% and 50%.",
  "width": "container",
  "height": 280,
  "data": {
    "sequence": {
      "start": 0,
      "stop": 80001,
      "step": 250,
      "as": "z"
    }
  },
  "transform": [
    {
      "calculate": "0.2",
      "as": "20% threat probability"
    },
    {
      "calculate": "0.5",
      "as": "50% threat probability"
    },
    {
      "fold": [
        "20% threat probability",
        "50% threat probability"
      ],
      "as": [
        "Scenario",
        "t"
      ]
    },
    {
      "calculate": "datum.z + datum.t * 1000000 * 0.2 * exp(-datum.z / 20000)",
      "as": "Total cost"
    }
  ],
  "encoding": {
    "color": {
      "field": "Scenario",
      "type": "nominal",
      "sort": [
        "20% threat probability",
        "50% threat probability"
      ],
      "legend": {
        "orient": "bottom",
        "title": null
      }
    }
  },
  "layer": [
    {
      "mark": {
        "type": "line",
        "strokeWidth": 2.5
      },
      "encoding": {
        "x": {
          "field": "z",
          "type": "quantitative",
          "title": "Additional security expenditure",
          "axis": {
            "format": "$,.0f",
            "tickCount": 4
          },
          "scale": {
            "domain": [
              0,
              80000
            ]
          }
        },
        "y": {
          "field": "Total cost",
          "type": "quantitative",
          "title": "Total expected cost",
          "axis": {
            "format": "$,.0f",
            "tickCount": 4
          },
          "scale": {
            "domain": [
              0,
              110000
            ]
          }
        },
        "tooltip": [
          {
            "field": "Scenario",
            "type": "nominal"
          },
          {
            "field": "z",
            "title": "Security expenditure",
            "type": "quantitative",
            "format": "$,.0f"
          },
          {
            "field": "Total cost",
            "type": "quantitative",
            "format": "$,.0f"
          }
        ]
      }
    },
    {
      "transform": [
        {
          "filter": "datum.z === 0"
        },
        {
          "calculate": "max(0, 20000 * log(datum.t * 1000000 * 0.2 / 20000))",
          "as": "Optimum"
        },
        {
          "calculate": "datum.Optimum + datum.t * 1000000 * 0.2 * exp(-datum.Optimum / 20000)",
          "as": "Minimum cost"
        }
      ],
      "mark": {
        "type": "rule",
        "strokeDash": [
          4,
          4
        ],
        "opacity": 0.65
      },
      "encoding": {
        "x": {
          "field": "Optimum",
          "type": "quantitative",
          "title": "Additional security expenditure",
          "axis": {
            "format": "$,.0f",
            "tickCount": 4
          },
          "scale": {
            "domain": [
              0,
              80000
            ]
          }
        },
        "y": {
          "field": "Minimum cost",
          "type": "quantitative",
          "title": "Total expected cost",
          "axis": {
            "format": "$,.0f",
            "tickCount": 4
          },
          "scale": {
            "domain": [
              0,
              110000
            ]
          }
        },
        "y2": {
          "datum": 0
        }
      }
    },
    {
      "transform": [
        {
          "filter": "datum.z === 0"
        },
        {
          "calculate": "max(0, 20000 * log(datum.t * 1000000 * 0.2 / 20000))",
          "as": "Optimum"
        },
        {
          "calculate": "datum.Optimum + datum.t * 1000000 * 0.2 * exp(-datum.Optimum / 20000)",
          "as": "Minimum cost"
        }
      ],
      "mark": {
        "type": "point",
        "filled": true,
        "size": 85
      },
      "encoding": {
        "x": {
          "field": "Optimum",
          "type": "quantitative",
          "title": "Additional security expenditure",
          "axis": {
            "format": "$,.0f",
            "tickCount": 4
          },
          "scale": {
            "domain": [
              0,
              80000
            ]
          }
        },
        "y": {
          "field": "Minimum cost",
          "type": "quantitative",
          "title": "Total expected cost",
          "axis": {
            "format": "$,.0f",
            "tickCount": 4
          },
          "scale": {
            "domain": [
              0,
              110000
            ]
          }
        },
        "tooltip": [
          {
            "field": "Scenario",
            "type": "nominal"
          },
          {
            "field": "Optimum",
            "title": "Optimal expenditure",
            "type": "quantitative",
            "format": "$,.0f"
          },
          {
            "field": "Minimum cost",
            "title": "Minimum total expected cost",
            "type": "quantitative",
            "format": "$,.0f"
          }
        ]
      }
    }
  ]
}
```

*Figure 4. Illustrative total expected cost curves under the original and increased annual threat probability. Markers indicate the respective cost-minimising levels of additional security expenditure.*

{{< details summary="Deriving the optimal level of security expenditure" >}}

Returning to the targeted threat in isolation, the Gordon-Loeb condition for an interior optimum ($z^* > 0$) becomes:

$$
-t_a\delta S_z(z^*,v)=1
$$

Assuming $t_a>0$, $\delta>0$, $S_z<0$, $S_{zz}>0$ and a fixed conditional breach probability function, implicit differentiation gives:

$$
\frac{\partial z^*}{\partial t_a}
=-\frac{S_z}{t_a S_{zz}}>0,
\qquad
\frac{\partial z^*}{\partial \delta}
=-\frac{S_z}{\delta S_{zz}}>0
$$

At an interior optimum, an increase in the probability of a targeted threat or in the potential loss of a breach warrants greater security expenditure. At a boundary optimum of zero, an increase may initially be insufficient to justify additional investment.

For the numerical example in Figure 4, take the illustrative security effectiveness function:

$$
S(z,v)=v e^{-z/k}
$$

where $k>0$ is a cost scale for reducing vulnerability. Minimising $z+t_a\delta v e^{-z/k}$ over $z\geq 0$ gives:

$$
z^*=\max\left(0,k\ln\left(\frac{t_a\delta v}{k}\right)\right)
$$

for positive $t_a$, $\delta$ and $v$. With $k=\char36 20,000$, $v=0.2$ and $\delta=\char36 1,000,000$, the original threat probability of $0.2$ gives an optimal additional expenditure of approximately \$13,863. An increase in threat probability to $0.5$ raises it to approximately \$32,189.

The increase in optimal security expenditure is entirely attributable to the change in threat probability. Whilst the numerical results depend on the chosen security effectiveness function, the direction of the change does not depend on this particular functional form, provided the earlier assumptions hold.

{{< /details >}}

### As per my last assessment

Finding that weaknesses implicated in a breach were already on an organisation's risk register is, unfortunately, not an unfamiliar experience in incident response. Risk acceptances are decisions made under prevailing conditions, and even if every such decision an organisation has made was economically optimal at the time, there is little reason to expect them to remain so.

For example, in its case against Medibank,[^oaic-medibank-concise-statement] the Information Commissioner alleges that deficiencies in multi-factor authentication (MFA) and privileged access had been identified in earlier assessments, both of which feature in its account of the subsequent breach.

Whilst changes in attacker economics may increase $t_a$, changes to the regulatory environment have increased potential losses, $\delta$. The maximum applicable corporate civil penalty for a serious privacy interference is now at least \$50 million per contravention, compared with \$2.22 million prior to December 2022.[^privacy-amendment-act-2022][^oaic-medlab-penalties][^privacy-act-1988] Historical estimates of the costs of a breach may consequently be as outdated as estimates of its likelihood.

Organisations ought to be revisiting both the risks they have accepted and the assumptions underpinning that acceptance. **Every accepted risk needs an expiry date, a named owner and conditions for reassessment. When that owner leaves, their successor should have to explicitly review the acceptance.**

## A deliberate reduction in asset value

There is also the question of whether organisations should hold some of the information they are paying to protect.

Making it known that a compromise would yield less of value may afford some economic protection against targeted intrusions. Independently of its effect on attacker behaviour, data minimisation can also reduce the consequences of a breach. Both effects may reduce the economically optimal security expenditure.

Latitude Financial's 2023 breach involved some 6.1 million additional records, approximately 94% of which had been provided before 2013.[^latitude-cybercrime-update] The cost of retaining information must include the cost of securing it and the residual risk assumed throughout its retention.

The value of collecting information ought to justify these costs.

{{< details summary="Extending the model to decisions about collecting and retaining data" >}}

Let $D$ represent the organisation's data holdings, $V(D)$ their business value and $K(D)$ their ongoing non-security holding costs. Considering the targeted threat in isolation, extending Gordon-Loeb to account for these quantities gives:

$$
L(z,D)=z+K(D)-V(D)+t_a(D)\delta(D)S_a(z,v;D)
$$

Evaluating $t_a(D)$ at the existing security posture, the organisation's data collection decision can then be understood as:

$$
\min_D\left[\min_{z\geq0}L(z,D)\right]
$$

Subject to applicable constraints and accounting for transition costs, the value of holding information must justify its holding costs, optimal security expenditure and residual expected losses. This excludes any costs imposed on parties other than the organisation.

{{< /details >}}

### Selling hammers doesn't need your face

On 1 December 2026, Australian hardware retailer Bunnings announced its intention to roll out facial recognition technology across most of its Australian stores, citing the need to protect staff and customers from serious harm and combat organised retail crime and high-value theft by repeat offenders.[^bunnings-frt-rollout] These are legitimate business concerns. However, the approach Bunnings has chosen requires the collection and processing of biometric information from everyone entering the participating stores.

It just so happens that this is not Bunnings' first deployment of facial recognition technology. Between 2018 and 2021, Bunnings operated facial recognition systems across more than sixty stores in Victoria and New South Wales. In a 2024 determination, the Privacy Commissioner found that Bunnings had contravened several Australian Privacy Principles.[^pc-bunnings-determination] Whilst the Administrative Review Tribunal subsequently found that Bunnings could rely on an exemption to the requirement to obtain consent in the circumstances of its trial, it upheld findings concerning deficiencies in its privacy governance and notification practices.[^oaic-bunnings-art-decision]

Collecting new categories of sensitive information changes an organisation's threat model, and minimising retention of that data does not absolve it of its security and privacy obligations. The ongoing costs of securing that information, together with the residual risks associated with its collection, should form part of the business case for the technology, not be left for the security team to justify after deployment.

Most business problems aren't new, and neither are many of their solutions. Staff training, physical security, insurance and the acceptance of some losses are all fairly unremarkable measures retailers have used for decades to manage these risks. Once all associated costs have been properly accounted for, it may be more economical to continue relying on such measures than to incur the additional costs and risks associated with collecting biometric information.

Even where there is a sound commercial case for collecting information, doing so may be suboptimal for wider society. Businesses not only accept risks themselves but impose them upon others, deriving the commercial benefit from the data whilst externalising much of the cost should those risks be realised.[^imf-economics-of-data] It is then the role of government, through regulation and penalties, to better align commercial and societal incentives. If breaches become more frequent and severe, businesses should expect growing pressure for stricter regulation and greater penalties.

## Adjusting to market conditions

Much of the economic protection historically afforded to Australian businesses may have been a consequence of the scarcity of skilled labour amongst their attackers. There is little reason to expect security decisions made under those conditions to remain appropriate as that scarcity diminishes.

There are two broad ways of making an organisation a less attractive target: increasing the cost of compromising it and reducing the value of doing so. The latter is no substitute for the former, but it is not a problem the security team can solve on its own. Much of the cost of securing an organisation's systems and data is a consequence of decisions made elsewhere in the business.

The price of attacking an organisation is falling. The price of adequately defending one may not be.

In my next post, I'll stop LARPing as an economist and return to my area of expertise to explore how much of our security architecture and operations depended on our attackers having better things to do, and which hardening measures I've seen work now that they don't.

[^abc-december-cyberattacks]: B. Morris-Grant and wires, "Bunnings cyber attack scale will take 'long time' to figure out, expert warns," ABC News, Dec. 28, 2026. Accessed: Dec. 28, 2026. [Online]. Available: [abc.net.au](https://www.abc.net.au/news/2026-12-28/experts-left-unsurprised-by-bunnings-cyber-attack-update/107540342).
[^pm-press-conf]: A. Albanese, A. Bradshaw, and M. McGuinness, "Press conference - Sydney," Prime Minister of Australia, transcript, Dec. 22, 2026. Accessed: Dec. 28, 2026. [Online]. Available: [pm.gov.au](https://www.pm.gov.au/media/press-conference-sydney-42).
[^jobs-skills-au-migrants]: Jobs and Skills Australia, "Australian Labour Market for Migrants - October 2025," Canberra, ACT, Australia, Oct. 31, 2025. Accessed: Dec. 28, 2026. [Online]. Available: [jobsandskills.gov.au](https://www.jobsandskills.gov.au/download/19864/australian-labour-market-migrants-october-2025/3543/australian-labour-market-migrants-october-2025/pdf).
[^artemis-study]: J. W. Lin et al., "Comparing AI agents to cybersecurity professionals in real-world penetration testing," arXiv:2512.09882, Dec. 2025. Accessed: Dec. 28, 2026. [Online]. Available: [arxiv.org](https://arxiv.org/abs/2512.09882).
[^asd-dec]: Australian Signals Directorate, "Recent experiences of AI-enabled offensive security tools," Australian Cyber Security Centre, advisory, Dec. 3, 2026. Accessed: Dec. 28, 2026. [Online]. Available: [cyber.gov.au](https://www.cyber.gov.au/advisory/recent-experiences-of-ai-enabled-offensive-security-tools).
[^gtig-ai-attacks]: A. Blum, K. Vanderlee, J. Xia, and D. Mainor, "GTIG AI Threat Tracker: Agentic Threat Activity Crosses a Significant Threshold," Google Cloud Blog, Nov. 16, 2026. Accessed: Dec. 28, 2026. [Online]. Available: [cloud.google.com](https://cloud.google.com/blog/topics/threat-intelligence/agentic-threat-activity-crosses-a-significant-threshold).
[^stanford-ai-index]: AI Index Steering Committee, "Research and development," in *The AI Index 2025 Annual Report*, Institute for Human-Centered AI, Stanford University, Stanford, CA, USA, Apr. 2025, ch. 1. Accessed: Dec. 28, 2026. [Online]. Available: [hai.stanford.edu](https://hai.stanford.edu/ai-index/2025-ai-index-report/research-and-development).
[^htb-neurogrid-ctf]: Hack The Box, "Stop Hiring Like It's 2025: AI-Augmented Cybersecurity Performance Data Every CISO Needs," CISO Briefing, Mar. 2026. Accessed: Dec. 28, 2026. [Online]. Available: [hackthebox.com](https://www.hackthebox.com/hubfs/HTB_NeuroGridCTF_AI-Report_CISO%20Briefing_A4-digital_FINAL.pdf).
[^rand-human-uplift]: J. Aguirre et al., "Investigating the potential use of frontier AI models for offensive cyberattacks: A human uplift study," RAND Europe, Rep. RR-A3892-1, May 2026. Accessed: Dec. 28, 2026. [Online]. Available: [rand.org](https://www.rand.org/content/dam/rand/pubs/research_reports/RRA3800/RRA3892-1/RAND_RRA3892-1.pdf).
[^chainalysis-payments]: Chainalysis Team, "Total Ransomware Payments Stagnate for Second Consecutive Year, While Attacks Escalate," Chainalysis, Feb. 26, 2026. Accessed: Dec. 28, 2026. [Online]. Available: [chainalysis.com](https://www.chainalysis.com/blog/crypto-ransomware-2026/).
[^ms-crime-market]: C. Herley and D. Florêncio, "Nobody sells gold for the price of silver: Dishonesty, uncertainty and the underground economy," Microsoft Research, Redmond, WA, USA, Tech. Rep. MSR-TR-2009-34, Jun. 2009. Accessed: Dec. 28, 2026. [Online]. Available: [microsoft.com](https://www.microsoft.com/en-us/research/publication/nobody-sells-gold-for-the-price-of-silver-dishonesty-uncertainty-and-the-underground-economy/).
[^commodity-cybercrime]: R. van Wegberg et al., "Plug and prey? Measuring the commoditization of cybercrime via online anonymous markets," in *Proc. 27th USENIX Security Symp. (USENIX Security 18)*, Baltimore, MD, USA, Aug. 2018, pp. 1009-1026. Accessed: Dec. 28, 2026. [Online]. Available: [usenix.org](https://www.usenix.org/conference/usenixsecurity18/presentation/van-wegberg).
[^zerofox-iab-market]: ZeroFox Intelligence, "The Role of Initial Access Brokers in Ransomware Operations," ZeroFox, May 26, 2026. Accessed: Dec. 28, 2026. [Online]. Available: [zerofox.com](https://www.zerofox.com/intelligence/the-role-of-initial-access-brokers-in-ransomware-operations/).
[^anatomy-cyberattacks]: J.-W. Chang, K. Jayachandran, C. A. Ramírez, and A. Tintera, "On the anatomy of cyberattacks," *Economics Letters*, vol. 238, Art. no. 111676, May 2024, doi: [10.1016/j.econlet.2024.111676](https://doi.org/10.1016/j.econlet.2024.111676).
[^aic-ransomware-victimisation]: I. Voce and A. Morgan, "Ransomware victimisation among Australian computer users," Australian Institute of Criminology, Canberra, ACT, Australia, Stat. Bull. 35, Oct. 12, 2021. Accessed: Dec. 28, 2026. [Online]. Available: [aic.gov.au](https://www.aic.gov.au/publications/sb/sb35).
[^coveware-q4-2021]: Coveware, "Law enforcement pressure forces ransomware groups to refine tactics in Q4 2021," Coveware, Feb. 3, 2022. Accessed: Dec. 28, 2026. [Online]. Available: [coveware.com](https://coveware.com/2022/02/law-enforcement-pressure-forces-ransomware-groups-to-refine-tactics-in-q4-2021/).
[^sophos-smb]: Sophos Ltd., "Securing Small Businesses Against Advanced Cyberthreats," Sophos Ltd., Abingdon, U.K., white paper WP-NP, Feb. 2023. Accessed: Dec. 28, 2026. [Online]. Available: [enterpriseav.com](https://www.enterpriseav.com/datasheets/sophos-mdr/sophos-mdr-for-small-businesses-wp.pdf).
[^sophos-2023]: Sophos Ltd., "The State of Ransomware 2023," Sophos Ltd., Abingdon, U.K., white paper, May 2023. Accessed: Dec. 28, 2026. [Online]. Available: [academia.co.uk](https://academia.co.uk/wp-content/uploads/2024/05/sophos-state-of-ransomware-2023-wp.pdf).
[^auda-small-business-cyber-risk]: auDA, "'Too small to be a target': New report finds cyber security mindset puts small businesses at risk," auDA, Jul. 13, 2026. Accessed: Dec. 28, 2026. [Online]. Available: [auda.org.au](https://www.auda.org.au/news-insights/statements/too-small-to-be-a-target-new-report-finds-cyber-security-mindset-puts-small-businesses-at-risk/).
[^abc-australia-post-data-sale]: A. Lavoipierre, "Australia Post data advertised for sale on dark web for $US15,000," ABC News, Dec. 14, 2026. Accessed: Dec. 28, 2026. [Online]. Available: [abc.net.au](https://www.abc.net.au/news/2026-12-14/australia-post-data-for-sale-on-dark-web/107490980).
[^woolworths-sales-impact]: Woolworths Group Ltd., "Update on Woolworths Group cyber incidents," ASX announcement, Dec. 31, 2026. Accessed: Jan. 2, 2027. [Online]. Available: [woolworthsgroup.com.au](https://www.woolworthsgroup.com.au/au/en/our-newsroom/media-releases/latest-news/2026/ASX-annoucement-31-dec-update-on-Woolworths-Group-cyber-incidents.html).
[^gordon-loeb-model]: L. A. Gordon and M. P. Loeb, "The economics of information security investment," *ACM Trans. Inf. Syst. Secur.*, vol. 5, no. 4, pp. 438-457, Nov. 2002, doi: [10.1145/581271.581274](https://doi.org/10.1145/581271.581274).
[^oaic-medibank-concise-statement]: Australian Information Commissioner, *Australian Information Commissioner v Medibank Private Limited*, concise statement, Federal Court of Australia, Victoria Registry, file no. VID497/2024, Jun. 19, 2024. Accessed: Dec. 28, 2026. [Online]. Available: [oaic.gov.au](https://www.oaic.gov.au/__data/assets/pdf_file/0025/221974/Australian-Information-Commissioner-v-Medibank-Private-Limited-concise-statement.pdf).
[^privacy-amendment-act-2022]: Commonwealth of Australia, *Privacy Legislation Amendment (Enforcement and Other Measures) Act 2022* (Cth), No. 83, 2022, Federal Register of Legislation. Accessed: Dec. 28, 2026. [Online]. Available: [legislation.gov.au](https://www.legislation.gov.au/C2022A00083/asmade/details).
[^oaic-medlab-penalties]: Office of the Australian Information Commissioner, "Australian Clinical Labs ordered to pay penalties in relation to Medlab Pathology data breach in first for Privacy Act," media release, Oct. 9, 2025. Accessed: Dec. 28, 2026. [Online]. Available: [oaic.gov.au](https://www.oaic.gov.au/news/media-centre/australian-clinical-labs-ordered-to-pay-penalties-in-relation-to-medlab-pathology-data-breach-in-first-for-privacy-act).
[^privacy-act-1988]: Commonwealth of Australia, *Privacy Act 1988* (Cth), s. 13G, Federal Register of Legislation. Accessed: Dec. 28, 2026. [Online]. Available: [legislation.gov.au](https://www.legislation.gov.au/C2004A03712/latest).
[^latitude-cybercrime-update]: Latitude Financial, "Cybercrime Update," media release, Mar. 27, 2023. Accessed: Dec. 28, 2026. [Online]. Available: [latitudefinancial.com.au](https://www.latitudefinancial.com.au/about-us/media-releases/cybercrime-update-27-03-2023.html).
[^oaic-bunnings-art-decision]: Office of the Australian Information Commissioner, "Privacy Commissioner statement on Administrative Review Tribunal's Bunnings decision," media release, Mar. 5, 2026. Accessed: Dec. 28, 2026. [Online]. Available: [oaic.gov.au](https://www.oaic.gov.au/news/media-centre/privacy-commissioner-statement-on-administrative-review-tribunals-bunnings-decision).
[^imf-economics-of-data]: Y. Carrière-Swallow and V. Haksar, "The economics and implications of data: An integrated perspective," International Monetary Fund, Washington, DC, USA, Departmental Paper 2019/013, Sep. 23, 2019, doi: [10.5089/9781513511436.087.A001](https://doi.org/10.5089/9781513511436.087.A001). Accessed: Dec. 28, 2026. [Online]. Available: [imf.org](https://www.imf.org/en/publications/departmental-papers-policy-papers/issues/2019/09/20/the-economics-and-implications-of-data-an-integrated-perspective-48596).
[^bunnings-frt-rollout]: Bunnings Group Ltd., "Bunnings to roll out facial recognition technology to keep team and customers safe," media release, Dec. 1, 2026. Accessed: Jan. 2, 2027. [Online]. Available: [bunnings.com.au](https://www.bunnings.com.au/media-centre/media-releases/2026/bunnings-to-roll-out-facial-recognition-technology-to-keep-team-and-customers-safe).
[^pc-bunnings-determination]: Australian Privacy Commissioner, *Commissioner Initiated Investigation into Bunnings Group Ltd (Privacy)* [2024] AICmr 230, Oct. 29, 2024. Accessed: Jan. 2, 2027. [Online]. Available: [austlii.edu.au](https://www.austlii.edu.au/cgi-bin/viewdoc/au/cases/cth/AICmr/2024/230.html).

<!--
UNUSED REFERENCES FROM EARLIER DRAFTS (not part of the published footnotes).
To restore a citation, move its definition outside this comment and cite its label.

[^asd-threat-report-2022-23]: Australian Signals Directorate, "ASD Cyber Threat Report 2022-2023," Australian Cyber Security Centre, Canberra, ACT, Australia, Nov. 14, 2023. Accessed: Dec. 28, 2026. [Online]. Available: [cyber.gov.au](https://www.cyber.gov.au/sites/default/files/2023-11/asd-cyber-threat-report-2023.pdf).
[^asd-threat-report-2023-24]: Australian Signals Directorate, "Annual Cyber Threat Report 2023-2024," Australian Cyber Security Centre, Canberra, ACT, Australia, Nov. 20, 2024. Accessed: Dec. 28, 2026. [Online]. Available: [cyber.gov.au](https://www.cyber.gov.au/sites/default/files/2024-11/asd-cyber-threat-report-2024.pdf).
[^hhs-cybersecurity-2022-review]: Health Sector Cybersecurity Coordination Center, "2022 Healthcare Cybersecurity Year in Review, and a 2023 Look-Ahead," U.S. Department of Health and Human Services, briefing no. 202302091300, Feb. 9, 2023, slide 71. Accessed: Dec. 28, 2026. [Online]. Available: [hhs.gov](https://www.hhs.gov/sites/default/files/2022-retrospective-and-2023-look-ahead.pdf#page=71).
[^coveware-q3-2026]: Coveware by Veeam, "Inside the Economics of Cyber Extortion: Q3 2026," Veeam, 2026. Accessed: Dec. 28, 2026. [Online]. Available: [veeam.com](https://www.veeam.com/analyst-reports/coveware-q3-2026-economics-cyber-extortion_wp.pdf).
[^flare-dark-web-data-prices]: A. Bergeron and R. Bergeron, "What is the Cost of Your Data on the Dark Web?," Flare, May 26, 2026. Accessed: Dec. 28, 2026. [Online]. Available: [flare.io](https://flare.io/learn/resources/blog/cost-of-data-dark-web).
[^apra-medibank-capital-requirement]: Australian Prudential Regulation Authority, "APRA takes action against Medibank Private in relation to cyber incident," media release, Jun. 27, 2023. Accessed: Dec. 28, 2026. [Online]. Available: [apra.gov.au](https://www.apra.gov.au/news-and-publications/apra-takes-action-against-medibank-private-relation-cyber-incident).
[^asd-threat-report-2025-26]: Australian Signals Directorate, "Year in review," in *Annual Cyber Threat Report 2025-26*, Australian Cyber Security Centre, Oct. 26, 2026. Accessed: Dec. 28, 2026. [Online]. Available: [cyber.gov.au](https://www.cyber.gov.au/publication/annual-cyber-threat-report-2025-26/year-in-review).
[^abs-business-characteristics-2024-25]: Australian Bureau of Statistics, "Characteristics of Australian Business, 2024-25 financial year," Canberra, ACT, Australia, 2026. Accessed: Dec. 28, 2026. [Online]. Available: [abs.gov.au](https://www.abs.gov.au/statistics/industry/technology-and-innovation/characteristics-australian-business/latest-release).
[^oaic-app-3-collection]: Office of the Australian Information Commissioner, "Chapter 3: APP 3 Collection of solicited personal information," *Australian Privacy Principles Guidelines*, ver. 1.2, updated May 13, 2026. Accessed: Dec. 28, 2026. [Online]. Available: [oaic.gov.au](https://www.oaic.gov.au/privacy/australian-privacy-principles/australian-privacy-principles-guidelines/chapter-3-app-3-collection-of-solicited-personal-information).
[^oaic-app-11-security-retention]: Office of the Australian Information Commissioner, "Chapter 11: APP 11 Security of personal information," *Australian Privacy Principles Guidelines*, ver. 1.3, updated Oct. 3, 2025. Accessed: Dec. 28, 2026. [Online]. Available: [oaic.gov.au](https://www.oaic.gov.au/privacy/australian-privacy-principles/australian-privacy-principles-guidelines/chapter-11-app-11-security-of-personal-information).
[^oaic-facial-recognition-guidance]: Office of the Australian Information Commissioner, "Privacy Commissioner publishes updated guidance on facial recognition in retail spaces," media release, Jul. 29, 2026. Accessed: Dec. 28, 2026. [Online]. Available: [oaic.gov.au](https://www.oaic.gov.au/news/media-centre/privacy-commissioner-publishes-updated-guidance-on-facial-recognition-in-retail-spaces).
[^uk-aisi-tests]: Cyber and Autonomous Systems Team, "Cyber Testing of GPT-6.2 Astra and GPT-6 Astra," UK AI Security Institute, 2026. Accessed: Dec. 28, 2026. [Online]. Available: [aisi.gov.uk](https://www.aisi.gov.uk/research/cyber-testing-of-gpt-6-2-astra-and-gpt-6-astra).
[^sophos-2022]: Sophos Ltd., "The State of Ransomware 2022," Sophos Ltd., Abingdon, U.K., white paper, Apr. 2022. Accessed: Dec. 28, 2026. [Online]. Available: [securenetworkinc.com](https://www.securenetworkinc.com/wp-content/uploads/2022/08/sophos-state-of-ransomware-2022.pdf).
-->
